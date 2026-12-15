const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const pagesController = require("../controllers/pages.js");

router.get("/experiences", wrapAsync(pagesController.experiences));
router.get("/help", pagesController.help);
router.get("/safety", pagesController.safety);
router.get("/cancellation", pagesController.cancellation);
router.get("/contact", pagesController.contact);
router.get("/about", pagesController.about);
router.get("/how-it-works", pagesController.howItWorks);
router.get("/sitemap", pagesController.sitemap);
router.get("/privacy", pagesController.privacy);
router.get("/terms", pagesController.terms);

module.exports = router;