"use strict";

let photos = [];
let currentIndex = 0;
let timerId = null;
const TICK_MS = 1000;

window.onload = main;

function main() {
  //document.querySelector() requirement
  const img = document.querySelector("#pviewer");
  
  const statusMsg = document.getElementById("status");
  const currentName = document.getElementById("currentName");

  //Inputs
  const folderIn = document.getElementById("folder");
  const commonIn = document.getElementById("common");
  const startIn = document.getElementById("startNum");
  const endIn = document.getElementById("endNum");

  //Folder Buttons
  const buttonLoad = document.getElementById("btnLoadFolder");
  const buttonFirst = document.getElementById("btnFirst");
  const buttonLast = document.getElementById("btnLast");
  const buttonNext = document.getElementById("btnNext");
  const buttonPrev = document.getElementById("btnPrev");

  //Slideshow buttons
  const buttonSlide = document.getElementById("btnSlide");
  const buttonRandom = document.getElementById("btnRandom");
  const buttonStop = document.getElementById("btnStop");

  //JSON buttons
  const jsonIn = document.getElementById("jsonURL");
  const buttonLoadJson = document.getElementById("btnLoadJson");






  img.src = "InitialImage.jpg";
  currentName.value = "InitialImage.jpg";

  function updateStatus(status) {
    statusMsg.textContent = status;
  }

  function showPhoto(index) {
    currentIndex = index;
    const src = photos[currentIndex];
    img.src = src;
    currentName.value = src;
  }

  function isLoaded() {
    if (!photos.length) {
      updateStatus("Error: you must load data first");
      return false;
    }
    return true;
  }





  buttonLoad.addEventListener("click", () => {
    const folder = folderIn.value;
    const common = commonIn.value;
    const start = startIn.value;
    const end = endIn.value;

    if (end < start) {
      updateStatus("Error: Invalid Range");
      photos = [];
      return;
    }

    photos = [];
    for (let i = start; i <= end; i++)
      photos.push(`${folder}${common}${i}.jpg`);

    updateStatus("Photo Viewer System");
    showPhoto(0);
  });

  buttonFirst.addEventListener("click", () => {
    if (!isLoaded()) return;
    showPhoto(0);
  });
  buttonLast.addEventListener("click", () => {
    if (!isLoaded()) return;
    showPhoto(photos.length - 1);
  });






  /* LAMBDA */
  const nextPhoto = () => {
    if (!isLoaded()) return;
    showPhoto((currentIndex + 1) % photos.length);
  };
  const prevPhoto = () => {
    if (!isLoaded()) return;
    showPhoto((currentIndex - 1 + photos.length) % photos.length);
  };

  buttonNext.addEventListener("click", nextPhoto);
  buttonPrev.addEventListener("click", prevPhoto);
  img.addEventListener("click", nextPhoto);






  //SLIDESHOW FUNCTIONS
  buttonSlide.addEventListener("click", startSequential);
  buttonRandom.addEventListener("click", startRandom);
  buttonStop.addEventListener("click", stopTimer);

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startSequential() {
    if (!isLoaded()) return;
    stopTimer();
    timerId = setInterval(swapSequential, TICK_MS);
  }

  function startRandom() {
    if (!isLoaded()) return;
    stopTimer();
    timerId = setInterval(swapRandom, TICK_MS);
  }

  function swapSequential() {
    showPhoto((currentIndex + 1) % photos.length);
  }

  function swapRandom() {
    showPhoto(Math.floor(Math.random() * photos.length));
  }




  //LOAD JSON
  buttonLoadJson.addEventListener("click", loadJson);

  async function loadJson() {
    const url = jsonIn.value;

    const response = await fetch(url);
    const data = await response.json();
    const urls = [];
    for (let i = 0; i < data.images.length; i++) {
      urls.push(data.images[i].imageURL);
    }

    photos = urls;
    updateStatus("Photo Viewer System");
    showPhoto(0);
  }
}
