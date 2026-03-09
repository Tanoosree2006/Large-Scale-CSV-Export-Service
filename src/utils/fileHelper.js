const fs = require("fs")

function fileExists(path){
 return fs.existsSync(path)
}

function deleteFile(path){
 if(fs.existsSync(path)){
  fs.unlinkSync(path)
 }
}

module.exports = {
 fileExists,
 deleteFile
}