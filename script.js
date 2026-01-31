const API_KEY = "586baaa295cf42c6a28112452252812";
const BASE_URL = "https://api.weatherapi.com/v1/forecast.json";

const main = document.querySelector("main");
const input = document.querySelector("input");
const switchBtn = document.querySelector(".switch");
const errorMsg = document.querySelector(".error span");

async function getWeatherData(city) {
  main.innerHTML = '<div class="loader">Loading...</div>';
  try {
    const res = await fetch(
      `${BASE_URL}?key=${API_KEY}&q=${city}&days=${7}&aqi=no&alerts=no`
    );
    const data = await res.json();

    if (data.error) {
      throw new Error(data.error.message);
    }

    return data;
  } catch (err) {
    console.log("Error fetching weather data:", err.message);
    main.innerHTML = `
    <div class="error">
        <i class="ph ph-warning-circle"></i>
        <span>${err.message}.. Please try again.</span>
    </div>`;
    localStorage.removeItem("lastCity");
    return null;
  }
}

let isCelsius = true;

switchBtn.addEventListener("click", () => {
  switchBtn.classList.toggle("active");
  isCelsius = !isCelsius;
  const lastCity = localStorage.getItem("lastCity") || "New Delhi";
  getWeatherData(lastCity).then((weatherData) => {
    if (weatherData) {
      clutter = "";
      main.innerHTML = "";
      renderWeather(weatherData);
    }
  });
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && input.value.trim() !== "") {
    localStorage.setItem("lastCity", input.value.trim());
    getWeatherData(input.value.trim()).then((weatherData) => {
      if (weatherData) {
        clutter = "";
        main.innerHTML = "";
        renderWeather(weatherData);
      }
    });
    input.value = "";
  }
});
let clutter = "";

const lastCity = localStorage.getItem("lastCity");
if (lastCity) {
  getWeatherData(lastCity).then((weatherData) => {
    renderWeather(weatherData);
  });
} else {
  getWeatherData("New Delhi").then((weatherData) => {
    renderWeather(weatherData);
  });
}

function renderWeather(data) {
  renderCurrent(data.current, data.location);
  renderDetails(data.current);
  renderForecast(data.forecast.forecastday);
  main.innerHTML = clutter;
}

function renderCurrent(current, location) {
  clutter += `
  <div class="card current">
      <div class="top">
        <div class="item">
          <i class="ph ph-map-pin"></i>
          <span class="location">${location.name}, ${location.country}</span>
        </div>
        <div class="item">
          <i class="ph ph-calendar"></i>
          <span class="date">${location.localtime}</span>
        </div>
      </div>
      <div class="bottom">
        <img src="https:${current.condition.icon}" alt="">
        <div class="temp">${
          isCelsius ? current.temp_c : current.temp_f
        }&#176;<span>${isCelsius ? "C" : "F"}</span></div>
        <div class="condition">${current.condition.text}</div>
      </div>
    </div>`;
}

function renderDetails(current) {
  clutter += `
  <div class="card details">
      <h2>Today's Highlight</h2>
      <div class="detail-grid">
        <div class="item">
          <h3>Humidity</h3>
          <div class="detail">
            <div class="left">
              ${current.humidity}%
            </div>
            <div class="right">
              <i class="ph ph-drop"></i>
              <span>${
                current.humidity > 70 ? "High for today!" : "Normal"
              }</span>
            </div>
          </div>
        </div>
        <div class="item">
          <h3>Wind Speed</h3>
          <div class="detail">
            <div class="left">
              ${current.wind_kph} kph
            </div>
            <div class="right">
              <i class="ph ph-wind"></i>
              <span>${current.wind_kph > 20 ? "Windy" : "Breezy"}</span>
            </div>
          </div>
        </div>
        <div class="item">
          <h3>UV Index</h3>
          <div class="detail">
            <div class="left">
              ${current.uv}
            </div>
            <div class="right">
              <i class="ph ph-sun"></i>
              <span>${current.uv > 5 ? "High UV" : "Low UV"}</span>
            </div>
          </div>
        </div>
        <div class="item">
          <h3>Visibility</h3>
          <div class="detail">
            <div class="left">
              ${current.vis_km} km
            </div>
            <div class="right">
              <i class="ph ph-eye"></i>
              <span>${
                current.vis_km > 10 ? "Clear View" : "Limited View"
              }</span>
            </div>
          </div>
        </div>
        <div class="item">
          <h3>Feels Like</h3>
          <div class="detail">
            <div class="left">
              ${isCelsius ? current.feelslike_c : current.feelslike_f}&#176; ${
    isCelsius ? "C" : "F"
  }
            </div>
            <div class="right">
              <i class="ph ph-thermometer"></i>
              <span>${
                isCelsius
                  ? current.feelslike_c > 25
                    ? "Warm"
                    : "Cool"
                  : current.feelslike_f > 77
                  ? "Warm"
                  : "Cool"
              }</span>
            </div>
          </div>
        </div>
        <div class="item">
          <h3>Precipitation</h3>
          <div class="detail">
            <div class="left">
              ${current.precip_mm} mm
            </div>
            <div class="right">
              <i class="ph ${
                current.precip_mm > 0 ? "ph-cloud-rain" : "ph-sun"
              }"></i>
              <span>${current.precip_mm > 1 ? "Rainy" : "Dry"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderForecast(forecast) {
  clutter += `
  <div class="card forecast">
      <h2>7-Day Forecast</h2>
      <div class="forecast-grid">
        ${forecast
          .map(
            (day) => `
        <div class="item">
          <div class="date">${new Date(
            day.date + "T00:00:00"
          ).toLocaleDateString("en-US", {
            day: "numeric",
            month: "long",
          })}</div>
          <span class="day">${new Date(
            day.date + "T00:00:00"
          ).toLocaleDateString("en-US", {
            weekday: "long",
          })}</span>
          <img src="https:${day.day.condition.icon}" alt="">
          <div class="temp">
            <span class="high">${
              isCelsius ? day.day.maxtemp_c : day.day.maxtemp_f
            }&#176;${isCelsius ? "C" : "F"}</span> /
            <span class="low">${
              isCelsius ? day.day.mintemp_c : day.day.mintemp_f
            }&#176;${isCelsius ? "C" : "F"}</span>
          </div>
        </div>
        `
          )
          .join("")}
      </div>
    </div>`;
}
