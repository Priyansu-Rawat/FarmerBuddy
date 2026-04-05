async function getWeather(city) {
  try {
    const apiKey = "f6a31cdb45308010650c330cbb05b8e7";

    const response1 = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`
    );

    const result = await response1.json();

    if (!result || result.length === 0) {
      alert("City not found!");
      return;
    }

    const lat = result[0].lat;
    const lon = result[0].lon;

    const weather_response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    );

    const weather_obj = await weather_response.json();

    // Extract
    const temperature = weather_obj.main.temp;
    const humidity = weather_obj.main.humidity;
    const wind_speed = weather_obj.wind.speed;
    const pressure = weather_obj.main.pressure;
    const visibility = weather_obj.visibility;

    const sunrise = new Date(weather_obj.sys.sunrise * 1000).toLocaleTimeString();
    const sunset = new Date(weather_obj.sys.sunset * 1000).toLocaleTimeString();

    const weather_condition = weather_obj.weather[0].description;

    // Update UI
    document.getElementById("place-name-id").innerHTML = city.toUpperCase();
    document.getElementById("temp-id").innerHTML = temperature + " °C";
    document.getElementById("weather-condition-id").innerHTML = weather_condition;

    document.getElementById("wind-speed-id").innerHTML = wind_speed + " m/s";
    document.getElementById("sunrise-id").innerHTML = sunrise;
    document.getElementById("sunset-id").innerHTML = sunset;
    document.getElementById("pressure-id").innerHTML = pressure + " hPa";
    document.getElementById("humidity-id").innerHTML = humidity + " %";
    document.getElementById("visibility-id").innerHTML = visibility + " m";

  } catch (error) {
    console.log("ERROR:", error);
    alert("Something went wrong! Check console (F12)");
  }
}

// Button event
document.getElementById("search-btn-id").addEventListener("click", () => {
  const city = document.getElementById("search-id").value;
  getWeather(city);
});
let map; // global

