from flask import Flask, render_template, request, redirect, url_for, flash
from flask_pymongo import PyMongo
from flask_login import UserMixin, login_user, logout_user, LoginManager, login_required
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta, timezone
from bson.objectid import ObjectId
import requests

# ----------------- CONFIG -----------------
app = Flask(__name__)
app.secret_key = 'RR'

app.config["MONGO_URI"] = "mongodb://localhost:27017/farmers"
mongo = PyMongo(app)

users_collection = mongo.db.users
records_collection = mongo.db.register_book

login_manager = LoginManager(app)
login_manager.login_view = "login"

# ----------------- USER CLASS -----------------
class User(UserMixin):
    def __init__(self, user_data):
        self.id = str(user_data["_id"])
        self.username = user_data["username"]
        self.email = user_data["email"]
        self.password = user_data["password"]

@login_manager.user_loader
def load_user(user_id):
    user_data = users_collection.find_one({"_id": ObjectId(user_id)})
    if user_data:
        return User(user_data)
    return None

# ----------------- TIME FUNCTION -----------------
def get_ist():
    ist_offset = timezone(timedelta(hours=5, minutes=30))
    return datetime.now(ist_offset)

# ----------------- ROUTES -----------------
@app.route('/')
def landing_page():
    return render_template('landing_page.html')

# ----------------- REGISTER -----------------
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == "POST":
        username = request.form.get('username')
        email = request.form.get('email')
        password = request.form.get('password')
        confirm_password = request.form.get('confirm-password')

        if password != confirm_password:
            return render_template('register.html', error="Passwords do not match")

        if users_collection.find_one({"email": email}):
            return render_template('register.html', error="Email already exists")

        hashed_password = generate_password_hash(password)

        users_collection.insert_one({
            "username": username,
            "email": email,
            "password": hashed_password
        })

        return redirect(url_for('login'))

    return render_template('register.html')

# ----------------- LOGIN -----------------
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == "POST":
        choice = request.form.get("username-email-choice")
        password = request.form.get('password')

        if choice == "Username":
            user_data = users_collection.find_one({"username": request.form.get('username-or-email')})
        else:
            user_data = users_collection.find_one({"email": request.form.get('username-or-email')})

        if user_data and check_password_hash(user_data["password"], password):
            login_user(User(user_data))
            return redirect(url_for('index'))  # better UX
        else:
            return render_template('login.html', error="Invalid credentials")

    return render_template('login.html')


@app.route("/calender")
def calendar():
    return render_template("calender.html")


# ----------------- HOME -----------------
@app.route("/home")
@login_required
def index():
    return render_template('home.html')

# ----------------- WEATHER (FIXED) -----------------
@app.route("/weather", methods=["GET", "POST"])
@login_required
def weather():
    weather_data = None

    if request.method == "POST":
        city = request.form.get("city")
        api_key = "YOUR_API_KEY"

        url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key}&units=metric"
        response = requests.get(url).json()

        if response.get("cod") != "404":
            weather_data = {
                "city": city,
                "temp": response["main"]["temp"],
                "humidity": response["main"]["humidity"],
                "desc": response["weather"][0]["description"]
            }

    return render_template("weather.html", data=weather_data)

# ----------------- RECORD MANAGEMENT -----------------
@app.route("/record_management")
@login_required
def record():
    all_data = list(records_collection.find())
    return render_template("record_manage.html", records=all_data)

@app.route("/mandi")
@login_required
def mandi():
    return render_template("mandi.html")

# ----------------- DASHBOARD -----------------
@app.route("/dashboard")
@login_required
def dashboard():
    total_records = records_collection.count_documents({})
    recent_records = list(records_collection.find().sort("timestamp", -1).limit(5))

    # Convert ObjectId to string (important for JS)
    for r in recent_records:
        r["_id"] = str(r["_id"])
        r["timestamp"] = str(r["timestamp"])

    return render_template(
        "dashboard.html",
        total=total_records,
        records=recent_records
    )
# ----------------- LOGOUT -----------------
@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))

# ----------------- ADD RECORD -----------------
@app.route('/add_desc', methods=['POST'])
@login_required
def add_desc():
    input_desc = request.form.get('input-desc')

    if not input_desc:
        flash("Please enter description", "info")
    else:
        records_collection.insert_one({
            "description": input_desc,
            "timestamp": get_ist()
        })
        flash("Added successfully", "success")

    return redirect(url_for('record'))

# ----------------- UPDATE / DELETE -----------------
@app.route('/alter_record', methods=['POST'])
@login_required
def alter_record():
    record_no = request.form.get('record_no')
    btn = request.form.get('alter_record')

    if btn == 'update':
        new_desc = request.form.get('new_desc')

        records_collection.update_one(
            {"_id": ObjectId(record_no)},
            {"$set": {"description": new_desc, "timestamp": get_ist()}}
        )
        flash("Updated successfully", "success")

    elif btn == 'delete':
        records_collection.delete_one({"_id": ObjectId(record_no)})
        flash("Deleted successfully", "success")

    return redirect(url_for('record'))

# ----------------- RUN -----------------
if __name__ == '__main__':
    app.run(debug=True)