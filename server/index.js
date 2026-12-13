import express from "express";
import compression from "compression";
import path from "path";
import morgan from "morgan";
import cors from "cors";
import { db } from "./db/db";
import AuthRouter from "./routes/auth";
import SearchRouter from "./routes/search";
import ProfileRouter from "./routes/profile";
import BirthdayRouter from "./routes/birthday";
import TeamRouter from "./routes/team";
import EditProfileRouter from "./routes/editProfile";
import ImageUploadRouter from "./routes/ImageUpload";
import EADRouter from "./routes/ead";
import DownloadsRouter from "./routes/downloads";
import { requireMediaAccess } from "./middleware/mediaAuth";
import { scheduleEadRetention } from "./utils/eadRetention";
import { scheduleEadDaily } from "./utils/eadDaily";

require('dotenv').config()

const app = express();
const port = process.env.PORT || 3002;


var corsWhitelist = {
  origin: 'http://localhost:3000/'
}

app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.text());
app.use(express.static(path.join(__dirname, "../build"), { index: false }));
app.use(morgan("dev"));
app.use(cors());

try {
  let val = db('user_login').select("1+1");
  console.log(`> DB Connected!`);
} catch(err) {
  console.log(`> DB Error:`, err)
}

// Student photos (personal/, pcomm/) need a login; team logos, banners and default avatars are public.
// One guarded mount covers every subfolder, so no folder can be reached around the check.
app.use('/serve/images', requireMediaAccess, express.static(path.join(__dirname, '../images'), { fallthrough: false }));

app.use("/api/user", AuthRouter);
app.use("/api/search", SearchRouter);
app.use("/api/profile", ProfileRouter);
app.use("/api/birthday", BirthdayRouter);
app.use("/api/team", TeamRouter);
app.use("/api/editprofile", EditProfileRouter);
app.use("/api/imageupload", ImageUploadRouter);
app.use("/api/ead", EADRouter);
app.use("/api/downloads", DownloadsRouter);

// app.get("*", (_, res) => {
//   const buildFile = path.resolve(__dirname, "../build/index.html");
//   res.sendFile(buildFile, (err) => {
//     if (err) console.log(err);
//   });
// });

app.listen(port, () => {
  console.log(`> Server running at: http://localhost:${port}`)
  // Deletes EAD forms after 2 years without activity (runs a minute after start, then daily)
  scheduleEadRetention()
  // EAD reminders to approvers and the council@ summary, once a day
  scheduleEadDaily()
});
