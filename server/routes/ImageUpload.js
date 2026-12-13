const { Router } = require("express")
const authMiddleware = require("../middleware/authmiddleware")
const path = require("path");
const fs = require("fs");
const multer = require('multer');

const profileFolderPath = path.join(__dirname, "../../public/images/profile/")
const officialFolderPath = path.join(__dirname, "../../public/images/official/")
const ccaFolderPath = path.join(__dirname, "../../public/images/cca/")

const ImageUploadRouter = Router({ caseSensitive: false })

const multerStorage = (folderPath, peopleid) => multer.diskStorage({
    filename: (req, file, cb) => {
        const ext = '.jpg'
        cb(null, peopleid + ext);
    },
    destination: (req, file, cb) => {
        cb(null, folderPath);
    },
});

function configureMulter(maxsize, folderPath, peopleid) {
  return multer({
      limits: {
          fileSize: maxsize,
          files: 1,
      },
      fileFilter: (req, file, cb) => {
          if (file.mimetype === "image/jpg" || file.mimetype === "image/jpeg") {
              cb(null, true);
          } else if (file.size > maxsize) {
              cb(new Error("Max file size of 5MB is allowed"), false);
              return new Error("Max file size of 5MB is allowed");
          } else {
              cb(new Error("Only .png, .jpg and .jpeg files are allowed"), false);
              return new Error("Only .png, .jpg and .jpeg files are allowed");
          }
      },
      storage: multerStorage(folderPath, peopleid),
  });
}

function uploadFile(req, res, next) {
  const maxsize = 1100 * 1024; //1.1MB
  const folderPath = path.join(__dirname, "../../images/personal/");
  let peopleid = res.locals.peopleid
  const upload = configureMulter(maxsize, folderPath, peopleid)
  try{
    upload.single('image')(req, res, function (err) {
        if (err instanceof multer.MulterError) {
          console.log(err)
          res.status(400).send({'success': false, 'data': null, 'error': err.message})
          return
        } else if (err) {
            console.log(err)
            res.status(400).send({'success': false, 'data': null, 'error': err.message})
            return
        }
        next()
    })
  }
  catch(err){
    res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    return
  }
}

function uploadFileCCA(req, res, next) {
  const maxsize = 1100 * 1024; //1.1MB
  const folderPath = path.join(__dirname, "../../images/cca/");
  let peopleid = res.locals.peopleid
  const upload = configureMulter(maxsize, folderPath, peopleid)
  try{
    upload.single('image')(req, res, function (err) {
        if (err instanceof multer.MulterError) {
          console.log(err)
          res.status(400).send({'success': false, 'data': null, 'error': err.message})
          return
        } else if (err) {
            console.log(err)
            res.status(400).send({'success': false, 'data': null, 'error': err.message})
            return
        }
        next()
    })
  }
  catch(err){
    res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
    return
  }
}

ImageUploadRouter.post("/upload_image", authMiddleware.verifyUser, uploadFile, async(req, res, next) => {
  try{
    try {
      if (req.file && req.file.filename) {
          return res
              .status(200)
              .send({ success: true, data: { fileName: path.join(__dirname, "../../images/personal/") + req.file.filename }, error: null });
      } else return res.status(400).send({ success: false, data: null, error: "Failed to upload file" });
    } catch (err) {
        return res.status(400).send({ success: false, data: null, error: "Failed to upload file due to multer error" });
    }
  }
  catch(err){
    console.log(err)
    res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
  }
});

ImageUploadRouter.post("/upload_image_cca", authMiddleware.verifyUser, uploadFileCCA, async(req, res, next) => {
  try{
    try {
      if (req.file && req.file.filename) {
          return res
              .status(200)
              .send({ success: true, data: { fileName: path.join(__dirname, "../../images/cca/") + req.file.filename }, error: null });
      } else return res.status(400).send({ success: false, data: null, error: "Failed to upload file" });
    } catch (err) {
        return res.status(400).send({ success: false, data: null, error: "Failed to upload file due to multer error" });
    }
  }
  catch(err){
    console.log(err)
    res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
  }
});

ImageUploadRouter.get("/serve_image", authMiddleware.verifyUser, async(req, res, next) => {
  try{
    let peopleid = req.query.id;
    const targetPath = path.join(profileFolderPath, peopleid + ".jpeg" );
    console.log(targetPath)
    let fileExists= fs.existsSync(targetPath)
    
    if(!fileExists){
      res.status(400).send({'success': false, 'data': null, 'error': 'File not found'})
      return
    }
    res.status(200).send({'success': true, 'data': {filePath: targetPath}, 'error': null})
  }
  catch(err){
    console.log(err)
    res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
  }
});

ImageUploadRouter.get("/serve_image_official", authMiddleware.verifyUser, async(req, res, next) => {
  try{
    let peopleid = req.query.id;
    const targetPath = path.join(officialFolderPath, peopleid + ".jpeg" );
    console.log(targetPath)
    let fileExists= fs.existsSync(targetPath)
    
    if(!fileExists){
      res.status(400).send({'success': false, 'data': null, 'error': 'File not found'})
      return
    }
    res.status(200).send({'success': true, 'data': {filePath: targetPath}, 'error': null})
  }
  catch(err){
    console.log(err)
    res.status(500).send({'success': false, 'data': null, 'error': 'Something unexpected has occurred, Please try again !'})
  }
});

module.exports = ImageUploadRouter;
