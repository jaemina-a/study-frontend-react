"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fs_1 = require("fs");
const path_1 = require("path");
const router = (0, express_1.Router)();
const dataPath = (0, path_1.join)(__dirname, '../data/db.json');
// GET count
router.get('/', (req, res) => {
    const data = JSON.parse((0, fs_1.readFileSync)(dataPath, 'utf-8'));
    res.json(data.count);
});
exports.default = router;
