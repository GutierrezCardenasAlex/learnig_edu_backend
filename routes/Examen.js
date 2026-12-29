const express = require("express");
const router = express.Router();

// Importamos los controladores
const {
  createExam,
  getExamForStudent,
  submitExam
} = require("../controllers/examController");

// Importamos tus middlewares existentes
const { auth, isInstructor, isStudent } = require("../middlewares/auth");

// --- RUTAS DE INSTRUCTOR ---
// Solo un instructor autenticado puede crear exámenes
router.post("/createExam", auth, isInstructor, createExam);

// --- RUTAS DE ESTUDIANTE ---
// 1. Obtener el examen para verlo (Auth requerido para verificar que compró el curso, si aplica)
router.get("/getExam/:examId", auth, isStudent, getExamForStudent);

// 2. Enviar las respuestas para calificación
router.post("/submitExam", auth, isStudent, submitExam);

module.exports = router;