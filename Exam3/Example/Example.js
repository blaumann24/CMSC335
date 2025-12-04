const express = require("express");
const app = express();
const path = require("path");
const portNumber = 7003;
const bodyParser = require("body-parser");

app.use(bodyParser.urlencoded({ extended: false }));

app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));

app.get("/getHTML", (req, res) => {
  res.send("<h1>Returning HTML</h1>");
});

app.get("/getURLParameters", (req, res) => {
   res.send(`Received age: ${req.query.age} salary: ${req.query.salary}`);
});

app.get("/getJSON", (req, res) => {
  const student = { name: "Mary", age: 15 };
  res.json(student);
});

app.get("/getRender", (req, res) => {
   const variables = { semester: "Summer" };
   res.render("summary", variables);
});

app.get("/getRouteParameters/:semester/CMSC:course", (req, res) => {
   res.send(`Received semester: ${req.params.semester}, course: ${req.params.course}`);
});
 
app.get("/getRedirect", (req, res) => {
   res.redirect("http://www.cs.umd.edu");
});

app.get("/getResourceNotFound", (req, res) => {
  const student = { name: "Mary", age: 15 };
  const httpNotFoundStatusCode = 404;

  res.status(httpNotFoundStatusCode);
  res.send("Cannot find resource (e.g., web page or file)");
});

app.post("/postSendingEmailAddress", (req, res) => {
  res.send(`<h2>Received via post email address ${req.body.email}</h2>`);
});

app.put("/putRequest", (req, res) => {
  res.send("<h2>Received put request</h2>");
});

app.delete("/deleteRequest", (req, res) => {
  res.send("<h2>Received delete request</h2>");
});

app.listen(portNumber);
console.log(`main URL http://localhost:${portNumber}/`);
