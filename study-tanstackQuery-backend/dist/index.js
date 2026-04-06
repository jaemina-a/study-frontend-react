"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const messages_1 = __importDefault(require("./routes/messages"));
const users_1 = __importDefault(require("./routes/users"));
const count_1 = __importDefault(require("./routes/count"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5001;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// API routes
app.use('/api/messages', messages_1.default);
app.use('/api/users', users_1.default);
app.use('/api/count', count_1.default);
// Serve frontend files
app.use(express_1.default.static(path_1.default.join(__dirname, '../../study-tanstackQuery-frontend/dist')));
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
