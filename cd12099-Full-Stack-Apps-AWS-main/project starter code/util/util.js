import fs from "fs";
import Jimp from "jimp";
import axios from "axios";

// filterImageFromURL
// helper function to download, filter, and save the filtered image locally
// returns the absolute path to the local image
// INPUTS
//    inputURL: string - a publicly accessible url to an image file
// RETURNS
//    an absolute path to a filtered image locally saved file
export async function filterImageFromURL(inputURL) {
  // return new Promise(async (resolve, reject) => {
  //   try {
  //     const photo = await Jimp.read(inputURL);
  //     const outpath =
  //       "/tmp/filtered." + Math.floor(Math.random() * 2000) + ".jpg";
  //     await photo
  //       .resize(256, 256) // resize
  //       .quality(60) // set JPEG quality
  //       .greyscale() // set greyscale
  //       .write(outpath, (img) => {
  //         resolve(outpath);
  //       });
  //   } catch (error) {
  //     reject(error);
  //   }
  // });

  try {
    const response = await axios.get(inputURL, {
      responseType: "arraybuffer",
      timeout: 10000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    const buffer = Buffer.from(response.data);
    const photo = await Jimp.read(buffer);
    const outpath = `/tmp/filtered.${Math.floor(Math.random() * 2000)}.jpg`;
    await photo.resize(256, 256).quality(60).greyscale().writeAsync(outpath);
    return outpath;
  } catch (error) {
    console.error("filterImageFromURL error:", error);
    throw error;
  }
}

// deleteLocalFiles
// helper function to delete files on the local disk
// useful to cleanup after tasks
// INPUTS
//    files: Array<string> an array of absolute paths to files
export async function deleteLocalFiles(files) {
  for (let file of files) {
    fs.unlinkSync(file);
  }
}
