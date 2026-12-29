const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }], // Ej: ["Opción A", "Opción B", "Opción C"]
  correctAnswer: { 
    type: Number, 
    required: true, 
    select: false // IMPORTANTE: Oculto por defecto para que el estudiante no lo vea
  }, 
  points: { type: Number, default: 10 }
});

const examSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  course: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Course", 
    required: true 
  },
  instructor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", // El instructor que creó el examen
    required: true 
  },
  questions: [questionSchema],
  passingScore: { type: Number, default: 60 }, // Puntos mínimos para aprobar
  totalPoints: { type: Number, default: 0 },   // Suma automática de los puntos de preguntas
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Middleware para calcular el puntaje total del examen antes de guardarlo
examSchema.pre("save", function(next) {
  if (this.questions) {
    this.totalPoints = this.questions.reduce((sum, q) => sum + (q.points || 0), 0);
  }
  next();
});

module.exports = mongoose.model("Exam", examSchema);