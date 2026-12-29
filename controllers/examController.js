const Exam = require("../models/Exam");
const ExamResult = require("../models/ExamResult");

// --- LÓGICA DEL INSTRUCTOR ---

// 1. Crear un Examen
exports.createExam = async (req, res) => {
  try {
    const { title, description, courseId, questions, passingScore } = req.body;
    
    // El ID del instructor viene del token (req.user)
    const instructorId = req.user._id;

    const newExam = new Exam({
      title,
      description,
      course: courseId,
      instructor: instructorId,
      questions,     // Se espera un array de objetos con questionText, options, correctAnswer, points
      passingScore
    });

    await newExam.save();

    return res.status(201).json({
      success: true,
      message: "Examen creado exitosamente",
      exam: newExam
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Error al crear el examen", error });
  }
};

// --- LÓGICA DEL ESTUDIANTE ---

// 2. Obtener Examen (Sin respuestas correctas)
exports.getExamForStudent = async (req, res) => {
  try {
    const { examId } = req.params;
    
    // IMPORTANTE: .select("-questions.correctAnswer") asegura que no enviamos las respuestas al front
    const exam = await Exam.findById(examId)
      .populate("course", "name")
      .select("-questions.correctAnswer"); 

    if (!exam) {
      return res.status(404).json({ message: "Examen no encontrado" });
    }

    return res.status(200).json({ success: true, exam });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Enviar Examen y Calificar (Acumular Puntos)
exports.submitExam = async (req, res) => {
  try {
    const { examId, answers } = req.body; // answers: [{ questionId, selectedOption }]
    const studentId = req.user._id;

    // A. Buscamos el examen CON las respuestas correctas para comparar (usando +)
    const exam = await Exam.findById(examId).select("+questions.correctAnswer");
    if (!exam) return res.status(404).json({ message: "Examen no existe" });

    let totalScore = 0;
    const gradedAnswers = [];

    // B. Algoritmo de calificación
    exam.questions.forEach((q) => {
      // Buscamos la respuesta del alumno para esta pregunta
      const userAnswer = answers.find(a => a.questionId === q._id.toString());
      
      let isCorrect = false;
      let selected = null;

      if (userAnswer) {
        selected = userAnswer.selectedOption;
        // Comparamos índices (Ej: 0 === 0)
        if (selected === q.correctAnswer) {
          totalScore += q.points;
          isCorrect = true;
        }
      }

      gradedAnswers.push({
        questionId: q._id,
        selectedOption: selected,
        isCorrect
      });
    });

    // C. Determinar si aprobó
    const status = totalScore >= exam.passingScore ? "PASSED" : "FAILED";

    // D. Guardar el resultado
    const result = await ExamResult.create({
      student: studentId,
      exam: examId,
      course: exam.course,
      scoreObtained: totalScore,
      status: status,
      answers: gradedAnswers
    });

    return res.status(200).json({
      success: true,
      message: "Examen calificado",
      score: totalScore,
      status: status,
      resultId: result._id
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: "Error al enviar examen", error });
  }
};