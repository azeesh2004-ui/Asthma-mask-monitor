let characteristic;

let wheezeCount = 0;
let lowSpO2Count = 0;
let poorAirCount = 0;

let riskScore = 0;

async function connect(){

const device = await navigator.bluetooth.requestDevice({
filters: [{ name: "Asthma_Mask" }],
optionalServices: ['12345678-1234-1234-1234-1234567890ab']
});

const server = await device.gatt.connect();

const service = await server.getPrimaryService(
'12345678-1234-1234-1234-1234567890ab'
);

characteristic = await service.getCharacteristic(
'abcd1234-5678-1234-5678-1234567890ab'
);

await characteristic.startNotifications();

characteristic.addEventListener(
'characteristicvaluechanged',
handleData
);

}

function handleData(event){

let value = new TextDecoder().decode(event.target.value);

let parts = value.trim().split(",");

let spo2 = parseInt(parts[0].split(":")[1]);
let air = parts[1].split(":")[1];
let wheeze = parts[2].split(":")[1];

let wheezeDetected = (wheeze === "true" || wheeze === "1");

// live display

document.getElementById("spo2").innerText = spo2 + "%";
document.getElementById("air").innerText = air;

if(wheezeDetected){
document.getElementById("wheeze").innerText="WHEEZE";
document.getElementById("wheeze").style.color="red";
}else{
document.getElementById("wheeze").innerText="NORMAL";
document.getElementById("wheeze").style.color="green";
}

// event detection

if(spo2 > 0 && spo2 < 92){

lowSpO2Count++;
addEvent("Low Oxygen");

}

if(air === "POOR"){

poorAirCount++;
addEvent("Poor Air Exposure");

}

if(wheezeDetected){

wheezeCount++;
addEvent("Wheeze Episode");

}

updateStats();

}

function updateStats(){

document.getElementById("wcount").innerText = wheezeCount;
document.getElementById("lowcount").innerText = lowSpO2Count;
document.getElementById("aircount").innerText = poorAirCount;

riskScore = (wheezeCount*2) + (lowSpO2Count*3) + (poorAirCount*1);

document.getElementById("risk").innerText = riskScore;

}

function addEvent(type){

let table = document.getElementById("log");

let row = table.insertRow();

let time = new Date().toLocaleTimeString();

row.insertCell(0).innerHTML = time;
row.insertCell(1).innerHTML = type;

}