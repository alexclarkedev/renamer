const express = require('express');
const path = require('path');
const colors = require('colors');
const sass = require('sass');
const root = process.cwd();
const config = require('../config/default.json');
const pjson = require('../package.json');

const PORT = process.env.PORT || config.port.local || 5555;
const Renamer = require('./static/js/server/renamer');

express()
  .use((req, res, next) => {
    if (!req.path.endsWith('.scss')) return next();
    const file = path.join(root, req.path);
    if (!file.startsWith(root + path.sep)) return res.sendStatus(403);
    try {
      res.type('text/css').send(sass.compile(file, { loadPaths: [root] }).css);
    } catch (err) {
      next(err);
    }
  })
  .use(express.json())
  .use(express.static(root))
  .use(express.static(path.join(__dirname, 'static')))
  .set('views', path.join(__dirname, 'views'))
  .set('view engine', 'ejs')
  .get('/', (req, res) => res.render('index'))
  .get('/getPackageJson', (req, res) => { res.json(pjson) })
  .post("/find-file", Renamer.findFile)
  .post("/rename-file", Renamer.renameFile)
  .post("/revert-files", Renamer.revertFiles)
  .post("/del-folders", Renamer.delFolders)
  .post("/sort-files", Renamer.sortFiles)
  .post("/find-and-replace", Renamer.findAndReplace)
  .post("/replaceFilenames", Renamer.replaceFilenames)
  .listen(PORT, () => {
    console.log(colors.black.bgGreen('RENAMER running...'));
    console.log(colors.yellow('Listening on:'));
    console.log(colors.blue(`http://localhost:${PORT}`));
  });
