 async function fetchAQIData(lat, lon) {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=0ce3de4355a7b773a80047f4da418380`
  );

  const formattedAQIData = await response.json();
  console.log("AQI Data:", formattedAQIData);
  let list = formattedAQIData.list[0].components;
  console.log("Components:", list);

  $("#no2")[0].innerText = 'NO2';
  $("#no2Value")[0].innerText = list.no2;
  $("#o3")[0].innerText = 'O3';
  $("#o3Value")[0].innerText = list.o3;
  $("#so2")[0].innerText = 'SO2';
  $("#so2Value")[0].innerText = list.so2;
  $("#co")[0].innerText = 'CO';
  $("#coValue")[0].innerText = list.co;
}

async function fetchFiveDays(lat, lon) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=b2e6f6b1654bb3e455214811cd397db8&units=metric`
  );

  const data = await res.json();
 updateFiveDaysForecast(data.list);
 updateTodayHourlyForecast(data.list);
}


  async function fetchData()
   {
    let cityName = document.getElementsByClassName('inputfield')[0].value;
    
    if (!cityName) {
      alert("Please enter a city name");
      return;
    }
    
    let requestData = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=b2e6f6b1654bb3e455214811cd397db8&units=metric`)
   let formattedData = await requestData.json(); 
    console.log("formatted data: ",formattedData);
   
   if (formattedData.cod !== 200) {
     alert("City not found. Please enter a valid city.");
     return;
   }
   
   let responseCityName = formattedData.name;
   let responseTemp = formattedData.main.temp;
   let skyDescription = formattedData.weather[0].description;
   $("#cityName")[0].innerText = responseCityName;
    $("#cityTemp")[0].innerText = responseTemp;
    $("#skyDesc")[0].innerText=skyDescription;
 
updateDateTime(formattedData.dt);

  function updateDateTime(dt) {
  const d = new Date(dt * 1000);

  const date = d.toDateString();
  const time = d.toLocaleTimeString([], {
  hour: '2-digit',
  minute: '2-digit'
});

  console.log("DATE:", date);
  console.log("TIME:", time);

  document.getElementById("date").innerText = date;
  document.getElementById("time").innerText = time;

 // updating sunrise and sunset
let sunriseTimeStamp = formattedData.sys.sunrise;
let sunsetTimeStamp = formattedData.sys.sunset;

let properSunriseTime = formatTime(sunriseTimeStamp);
let properSunsetTime = formatTime(sunsetTimeStamp);

console.log("Sunrise:", properSunriseTime);
console.log("Sunset:", properSunsetTime);

$("#sunriseTime").text(properSunriseTime);
$("#sunsetTime").text(properSunsetTime);

function formatTime(unix) {
  const d = new Date(unix * 1000);

  return d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}
let lat = formattedData.coord.lat;
let lon = formattedData.coord.lon;
fetchAQIData(lat, lon);
}

$("#metric1Name").text("Humidity");
$("#metric1Value").text(formattedData.main.humidity + " %");

$("#metric2Name").text("Wind Speed");
$("#metric2Value").text(formattedData.wind.speed + " m/s");

$("#metric3Name").text("Pressure");
$("#metric3Value").text(formattedData.main.pressure + " hPa");

$("#metric4Name").text("Feels Like");
$("#metric4Value").text(formattedData.main.feels_like + " °C");

fetchFiveDays(formattedData.coord.lat, formattedData.coord.lon);

  }

function updateTodayHourlyForecast(list) {
  let hourIndex = 0;
  
  $(".hourlyForecast").each(function () {
    if (hourIndex >= 5) return;
    
    const item = list[hourIndex];
    if (!item) return;
    
    const timeObj = new Date(item.dt * 1000);
    const time = timeObj.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
    
    $(this).find(".hourlyTime").text(time);
    $(this).find(".hourlyTemp").text(item.main.temp + "°C");
    
    hourIndex++;
  });
}

function updateFiveDaysForecast(list) {

  const usedDates = new Set();
  let rowIndex = 0;

  $(".forecastRow").each(function () {
    if (rowIndex >= 5) return;

    for (let i = 0; i < list.length; i++) {
      const item = list[i];

      // Pick midday forecast
      if (!item.dt_txt.includes("12:00:00")) continue;

      const dateObj = new Date(item.dt * 1000);
      const dateKey = dateObj.toDateString();

      // Skip if this day already used
      if (usedDates.has(dateKey)) continue;

      usedDates.add(dateKey);

      // Temperature
      $(this).find(".temp").text(item.main.temp + "°C");

      // Day name
      $(this).find(".day").text(
        dateObj.toLocaleDateString("en-US", { weekday: "long" })
      );

      // Date: DD/MM/YYYY
      const formattedDate =
        String(dateObj.getDate()).padStart(2, "0") + "/" +
        String(dateObj.getMonth() + 1).padStart(2, "0") + "/" +
        dateObj.getFullYear();

      $(this).find(".date").text(formattedDate);

      rowIndex++;
      break;
    }
  });
}

// Listen for Enter key on input field
document.querySelector('.inputfield').addEventListener('keypress', function(event) {
  if (event.key === 'Enter') {
    fetchData();
  }
});
