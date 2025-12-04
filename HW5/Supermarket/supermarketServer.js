const fs = require("fs");
const path = require("path");
const express = require("express");

const portNumber = 5001;
const app = express();



if (process.argv.length !== 3) {
  console.log("Usage supermarketServer.js jsonFile");
  process.exit(1);
}


const fileName = process.argv[2];

const fileContent = fs.readFileSync(fileName, "utf-8");
const data = JSON.parse(fileContent);

const items = data.itemsList
  .filter(it => it && typeof it.name === "string")
  .map(it => ({ name: it.name, cost: Number(it.cost) }));



function printItemsList() {
  if (!Array.isArray(items) || items.length === 0) {
    console.log("[]");
    return;
  }
  const body = items
    .map(it => `  { name: '${it.name}', cost: ${Number(it.cost)} }`)
    .join(",\n");
  console.log("[");
  console.log(body);
  console.log("]");
}




const showPrompt = () =>
  process.stdout.write("Type itemsList or stop to shutdown the server: ");

process.stdin.setEncoding("utf8");
process.stdin.on("readable", () => {
  const dataInput = process.stdin.read();
  if (dataInput !== null) {
    const command = dataInput.trim();
    if (command === "stop") {
      process.stdout.write("Shutting down the server");
      process.exit(0);
    } else if (command === "itemsList") {
      printItemsList();
      showPrompt();
    } else if (command) {
      process.stdout.write(`Invalid command: ${command}\n`);
      showPrompt();
    } else {
      showPrompt();
    }
    process.stdin.resume();
  }
});





app.set("views", path.resolve(__dirname, "templates"));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));


// app.use((request, response, next) => {
//   console.log(`Received url: ${request.url}`);
//   next();
// });



//ES6 class
class Item {
  #cost;      //private instance var
  constructor(name, cost) {     //contructor
    this.name = name;
    this.#cost = Number(cost);
  }
  getCost() { return this.#cost; }    //method
}
const itemObjects = items.map(o => new Item(o.name, o.cost));




//Catalog table
function buildItemsTable(arr) {
  const rows = arr
    .map(
      (it) => `<tr><td>${it.name}</td><td>${it.getCost().toFixed(2)}</td></tr>`
    )
    .join("");
  return `<table border="1"><tr><th>Item</th><th>Cost</th></tr>${rows}</table>`;
}


//Items list in Place order form
function buildSelectOptions(arr) {
  return arr.map(it => `<option value="${it.name}">${it.name}</option>`)
  .join("");
}


//Order confirmation table
function buildOrderTable(arr, selectedNames) {
  const selected = Array.isArray(selectedNames)
    ? selectedNames
    : selectedNames ? [selectedNames] : [];

  const chosen = arr.filter(it => selected.includes(it.name));
  const total = chosen.reduce((sum, it) => sum + it.getCost(), 0);

  const rows = chosen
    .map(it => `<tr><td>${it.name}</td><td>${it.getCost().toFixed(2)}</td></tr>`)
    .join("");
  return `<table border="1"><tr><th>Item</th><th>Cost</th></tr>${rows}<tr><td><strong>Total Cost:</strong></td><td>${total.toFixed(2)}</td></tr></table>`;
}




//Processing endpoints
app.get("/", (req, res) => {
  res.render("index");
});

app.get("/catalog", (req, res) => {
  res.render("displayItems", { itemsTable: buildItemsTable(itemObjects) });
});

app.get("/order", (req, res) => {
  res.render("placeOrder", { items: buildSelectOptions(itemObjects) });
});

app.post("/order", (req, res) => {
  const { name = "", email = "", delivery = "" } = req.body || {};
  const raw = req.body?.itemsSelected; 
  const selected = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const orderTable = buildOrderTable(itemObjects, selected);
  res.render("orderConfirmation", { name, email, delivery, orderTable });
});




app.listen(portNumber, (err) => {
  if (err) {
    console.log("Starting server failed.");
  } else {
    console.log(`Web server started and running at http://localhost:${portNumber}`);
    showPrompt();
  }
});
