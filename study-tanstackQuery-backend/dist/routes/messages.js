"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const router = (0, express_1.Router)();
const dataPath = path_1.default.join(__dirname, '../data/db.json');
// GET messages
router.get('/', async (req, res) => {
    try {
        const data = await fs_1.promises.readFile(dataPath, 'utf-8');
        const jsonData = JSON.parse(data);
        res.json(jsonData.messages);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});
exports.default = router;
