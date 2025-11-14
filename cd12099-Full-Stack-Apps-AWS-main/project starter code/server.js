import express from "express";
import bodyParser from "body-parser";
import { filterImageFromURL, deleteLocalFiles } from "./util/util.js";

// Init the Express application
const app = express();

// Set the network port
const port = process.env.PORT || 8082;

// Use the body parser middleware for post requests
app.use(bodyParser.json());

// @TODO1 IMPLEMENT A RESTFUL ENDPOINT
// GET /filteredimage?image_url={{URL}}
// endpoint to filter an image from a public url.
// IT SHOULD
//    1
//    1. validate the image_url query
//    2. call filterImageFromURL(image_url) to filter the image
//    3. send the resulting file in the response
//    4. deletes any files on the server on finish of the response
// QUERY PARAMATERS
//    image_url: URL of a publicly accessible image
// RETURNS
//   the filtered image file [!!TIP res.sendFile(filteredpath); might be useful]

/**************************************************************************** */
// http://localhost:8082/filteredimage?image_url=https://upload.wikimedia.org/wikipedia/commons/b/bd/Golden_tabby_and_white_kitten_n01.jpg
app.get("/filteredimage", async (req, res) => {
  const { image_url } = req.query;

  if (!image_url) {
    return res
      .status(400)
      .send({ message: "image_url query parameter is required" });
  }

  try {
    const urlObj = new URL(image_url);
    if (!["http:", "https:"].includes(urlObj.protocol)) {
      return res
        .status(400)
        .send({ message: "image_url must be a valid http or https URL" });
    }
  } catch (err) {
    return res.status(400).send({ message: "image_url must be a valid URL" });
  }

  try {
    const filteredPath = await filterImageFromURL(image_url);

    res.sendFile(filteredPath, (err) => {
      if (err) {
        console.error("Error sending file:", err);
        if (!res.headersSent) {
          return res.status(500).send({ message: "Error sending the file" });
        }
      }
      try {
        deleteLocalFiles([filteredPath]);
      } catch (delErr) {
        console.error("Error deleting file:", delErr);
      }
    });
  } catch (err) {
    console.error("Unable to process image:", err);
    return res
      .status(422)
      .send({ message: "Unable to process the image at the provided url" });
  }
});

//! END @TODO1

// Root Endpoint
// Displays a simple message to the user
app.get("/", async (req, res) => {
  res.send("try GET /filteredimage?image_url={{}}");
});

// Start the Server
app.listen(port, () => {
  console.log(`server running http://localhost:${port}`);
  console.log(`press CTRL+C to stop server`);
});
