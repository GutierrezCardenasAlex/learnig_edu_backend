const mongoose = require("mongoose");

const examResultSchema = new mongoose.Schema({
  student: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  exam: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Exam", 
    required: true 
  },
  course: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Course", 
    required: true 
  },
  scoreObtained: { type: Number, required: true }, // Puntos ganados
  status: { 
    type: String, 
    enum: ["PASSED", "FAILED"], 
    required: true 
  },
  answers: [
    {
      questionId: mongoose.Schema.Types.ObjectId,
      selectedOption: Number,
      isCorrect: Boolean
    }
  ],
  attemptDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ExamResult", examResultSchema);