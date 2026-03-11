const cities = [
  { name: "Delhi", lat: 28.61, lon: 77.23 },
  { name: "London", lat: 51.50, lon: -0.12 },
  { name: "New York", lat: 40.71, lon: -74.00 }
];

const API_BASE = "https://api.open-meteo.com/v1/forecast";

const container = document.getElementById("weatherContainer");
const loader = document.getElementById("loader");
const errorDiv = document.getElementById("error");

/* ---------------- WEATHER CODE MAP ---------------- */

const weatherMap = {
  clear: { codes: [0], emoji: "☀️", text: "Clear Sky" },
  cloudy: { codes: [1,2,3], emoji: "⛅", text: "Cloudy" },
  fog: { codes: [45,48], emoji: "🌫️", text: "Foggy" },
  rain: { codes: [51,53,55,61,63,65,66,67], emoji: "🌧️", text: "Rainy" },
  snow: { codes: [71,73,75,77], emoji: "❄️", text: "Snow" },
  storm: { codes: [80,81,82,95], emoji: "⛈️", text: "Storm" }
};

function getWeatherCondition(code){

  for(const key in weatherMap){

    if(weatherMap[key].codes.includes(code)){
      return weatherMap[key];
    }

  }

  return {emoji:"🌍",text:"Unknown"};

}

/* ---------------- API CALL ---------------- */

async function fetchWeather(city){

  const url = `${API_BASE}?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`;

  const response = await fetch(url);

  if(!response.ok){
    throw new Error(`API error for ${city.name}`);
  }

  const data = await response.json();

  return {
    city: city.name,
    temp: data.current_weather.temperature,
    code: data.current_weather.weathercode
  };

}

/* ---------------- CARD CREATION ---------------- */

function createWeatherCard({city,temp,code}){

  const condition = getWeatherCondition(code);

  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
      <div class="city">${city}</div>
      <div class="emoji">${condition.emoji}</div>
      <div class="temp">${temp}°C</div>
      <div class="condition">${condition.text}</div>
  `;

  container.appendChild(card);

}

/* ---------------- UI HELPERS ---------------- */

function showLoader(){
  loader.style.display="block";
}

function hideLoader(){
  loader.style.display="none";
}

function showError(message){
  errorDiv.textContent = message;
}

/* ---------------- MAIN FUNCTION ---------------- */

async function loadWeather(){

  showLoader();

  try{

    const promises = cities.map(fetchWeather);

    const results = await Promise.allSettled(promises);

    hideLoader();

    results.forEach(result => {

      if(result.status === "fulfilled"){
        createWeatherCard(result.value);
      }

      else{
        showError("⚠️ Some cities failed to load weather.");
        console.error(result.reason);
      }

    });

  }

  catch(error){

    hideLoader();
    showError("❌ Unable to fetch weather data");

  }

}

/* ---------------- INIT ---------------- */

document.addEventListener("DOMContentLoaded", loadWeather);