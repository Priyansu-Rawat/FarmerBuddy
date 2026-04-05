document.addEventListener("DOMContentLoaded", () => {

  const calendar = document.getElementById("calendar");
  const monthYear = document.getElementById("month-year");
  const cropText = document.getElementById("crop-text");
  const tipsBox = document.getElementById("tips-box");

  let currentDate = new Date();
  const apiKey = "f6a31cdb45308010650c330cbb05b8e7";

  // 🌾 Base crop data (fallback)
  const cropCalendar = {
    winter: "🌾 Wheat, Mustard",
    summer: "🌽 Maize, Cotton",
    monsoon: "🌾 Rice, Bajra"
  };

  function getSeason(month) {
    if (month >= 10 || month <= 1) return "winter";
    if (month >= 2 && month <= 5) return "summer";
    return "monsoon";
  }

  // 📅 Render calendar
  function renderCalendar() {
    calendar.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYear.innerText = currentDate.toLocaleString("default", {
      month: "long",
      year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    days.forEach(d => {
      const el = document.createElement("div");
      el.innerText = d;
      el.style.fontWeight = "bold";
      calendar.appendChild(el);
    });

    for (let i = 0; i < firstDay; i++) {
      calendar.appendChild(document.createElement("div"));
    }

    for (let i = 1; i <= totalDays; i++) {
      const day = document.createElement("div");
      day.classList.add("day");
      day.innerText = i;

      day.addEventListener("click", () => {
        const season = getSeason(month);
        cropText.innerText = cropCalendar[season];
        tipsBox.innerText = "Click 'Get Smart Advice' for weather-based tips";
      });

      calendar.appendChild(day);
    }
  }

  // 🌦️ SMART WEATHER + FARMING LOGIC
  window.getSmartData = async function () {
    const city = document.getElementById("city-input").value;

    if (!city) {
      alert("Enter city first!");
      return;
    }

    try {
      // Get coordinates
      const geo = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`
      );
      const geoData = await geo.json();

      const lat = geoData[0].lat;
      const lon = geoData[0].lon;

      // Get weather
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      );

      const weather = await weatherRes.json();

      const temp = weather.main.temp;
      const humidity = weather.main.humidity;
      const condition = weather.weather[0].description;

      // 🌱 Smart logic
      let advice = "";

      if (temp > 30) {
        advice = "🔥 High temp → Grow Cotton, Use irrigation frequently";
      } else if (temp < 15) {
        advice = "❄️ Cold → Grow Wheat, Protect from frost";
      } else if (humidity > 70) {
        advice = "🌧️ High humidity → Rice suitable, avoid waterlogging";
      } else {
        advice = "🌱 Moderate weather → Maize, Pulses best";
      }

      cropText.innerText = `🌤️ ${condition} | Temp: ${temp}°C`;
      tipsBox.innerText = advice;

    } catch (err) {
      console.log(err);
      alert("Error fetching weather!");
    }
  };

  // Navigation
  window.prevMonth = function () {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
  };

  window.nextMonth = function () {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
  };

  renderCalendar();
});