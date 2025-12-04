const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, ".env"),
});

const express = require("express");
const { MongoClient, ServerApiVersion } = require("mongodb");


if (process.argv.length !== 3) {
  console.log(`Usage: node ${path.basename(process.argv[1])} PORT_NUMBER`);
  process.exit(1);
}
const portNumber = process.argv[2];



const app = express();
app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));




//MongoDB
const uri = process.env.MONGO_CONNECTION_STRING;
const databaseName = "CMSC335DB";
const collectionName = "campApplicants";

const client = new MongoClient(uri, { serverApi: ServerApiVersion.v1 });
let applicantsCollection;


async function main() {
  const client = new MongoClient(uri, { serverApi: ServerApiVersion.v1 });

  try {
    await client.connect();
    const database = client.db(databaseName);
    applicantsCollection = database.collection(collectionName);

    app.listen(portNumber, () => {
      console.log(
        `Web server started and running at http://localhost:${portNumber}`
      );
      process.stdout.write("Stop to shutdown the server: ");
    });

    process.stdin.setEncoding("utf8");
    process.stdin.on("readable", () => {
      const dataInput = process.stdin.read();
      if (dataInput !== null) {
        const command = dataInput.trim();
        if (command === "stop") {
          process.stdout.write("Shutting down the server\n");
          process.exit(0);
        } else {
          process.stdout.write(`Invalid command: ${command}\n`);
          process.stdout.write("Stop to shutdown the server: ");
        }
        process.stdin.resume();
      }
    });
  } catch (e) {
    console.error("Error connecting to MongoDB or starting server:", e);
    process.exit(1);
  }
}

main();



//Routing

app.get("/", (req, res) => {
  res.render("index");
});

app.get("/apply", (req, res) => {
  res.render("apply");
});

app.get("/reviewApplication", (req, res) => {
  res.render("reviewApplication");
});

app.get("/adminGPA", (req, res) => {
  res.render("adminGPA");
});

app.get("/adminRemove", (req, res) => {
  res.render("adminRemove");
});





//Submit Application
app.post("/submitApplication", async (req, res) => {
  const { name, email, gpa, background } = req.body;

  const applicationDoc = {
    name,
    email,
    gpa: parseFloat(gpa),
    background,
  };

  await applicantsCollection.updateOne(
    { email: email },
    { $set: applicationDoc },
    { upsert: true }
  );

  const timestamp = new Date().toString();

  res.render("applicationResult", {
    application: applicationDoc,
    timestamp: timestamp,
  });
});


//Review Application
app.post("/processReviewApplication", async (req, res) => {
  const email = req.body.email;

  const doc = await applicantsCollection.findOne({ email: email });
  const timestamp = new Date().toString();

  res.render("reviewResult", {
    application: doc,
    email: email,
    timestamp: timestamp,
  });
});


//GPA
app.post("/processAdminGPA", async (req, res) => {
  const gpaValue = parseFloat(req.body.gpa);

  const cursor = applicantsCollection
    .find({ gpa: { $gte: gpaValue } })
    .sort({ gpa: 1, name: 1 });

  const results = await cursor.toArray();
  const timestamp = new Date().toString();

  res.render("gpaResult", {
    minGpa: gpaValue,
    applicants: results,
    timestamp: timestamp,
  });
});

//Remove All Applicants
app.post("/processAdminRemove", async (req, res) => {
  const result = await applicantsCollection.deleteMany({});
  const timestamp = new Date().toString();

  res.render("removeResult", {
    deletedCount: result.deletedCount,
    timestamp: timestamp,
  });
});