import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore";

import { db } from "./firebaseConfig";

const VALID_DIFFICULTIES = ["easy", "medium", "hard"];

const shuffleArray = (array = []) => {
  return [...array].sort(() => Math.random() - 0.5);
};

const normalizeGradeLevel = (value) => {
  return String(value || "").trim();
};

const getGradeLevelVariants = (value) => {
  const cleanGradeLevel = normalizeGradeLevel(value);
  const match = cleanGradeLevel.match(/(?:grade\s*)?([4-6])/i);

  return match
    ? [`Grade ${match[1]}`, match[1]]
    : [cleanGradeLevel];
};

const normalizeQuestion = ({ question, parentData, parentId, index }) => {
  return {
    id: `${parentId}_${index}`,

    question: String(question.question || "").trim(),
    questionType: question.questionType || "multiple_choice",

    choices: Array.isArray(question.choices)
      ? question.choices.map((choice) => String(choice || "").trim()).filter(Boolean)
      : [],

    answer: String(question.answer || "").trim(),

    correctReply: String(question.correctReply || "").trim(),
    wrongReply: String(question.wrongReply || "").trim(),

    order: question.order || index + 1,

    lessonId: parentData.lessonId || parentId,
    lessonTitle: parentData.lessonTitle || "Lesson",
    subjectId: parentData.subjectId || "",
    subjectName: parentData.subjectName || "",
    gradeLevel: parentData.gradeLevel || "",
    quarter: question.quarter || parentData.quarter || null,
    difficulty: question.difficulty || parentData.difficulty || "Easy",
  };
};


export const getDungeonQuestionsByDifficulty = async (difficulty, gradeLevel) => {
  const cleanDifficulty = String(difficulty || "").trim().toLowerCase();

  if (!VALID_DIFFICULTIES.includes(cleanDifficulty)) {
    throw new Error("Invalid difficulty. Use easy, medium, or hard.");
  }

  const cleanGradeLevel = normalizeGradeLevel(gradeLevel);
  if (!cleanGradeLevel) {
    return [];
  }

  const [questions, settingsSnapshot] = await Promise.all([
    getBattleQuestionsByGrade(cleanGradeLevel),
    getDoc(doc(db, "schoolSettings", "academicYear")),
  ]);
  const configuredQuarter = Number(settingsSnapshot.data()?.activeQuarter);
  const activeQuarter =
    Number.isInteger(configuredQuarter) &&
    configuredQuarter >= 1 &&
    configuredQuarter <= 4
      ? configuredQuarter
      : 2;

  return shuffleArray(
    questions.filter((question) => {
      const questionDifficulty = String(question.difficulty || "Easy")
        .trim()
        .toLowerCase();
      const questionQuarter = Number(question.quarter) || null;

      return (
        questionDifficulty === cleanDifficulty &&
        (questionQuarter === null || questionQuarter === activeQuarter)
      );
    })
  );
};


export const getBattleQuestionsByGrade = async (gradeLevel) => {
  const cleanGradeLevel = normalizeGradeLevel(gradeLevel);

  if (!cleanGradeLevel) {
    return [];
  }

  const battleQuery = query(
    collection(db, "questions"),
    where("gradeLevel", "in", getGradeLevelVariants(cleanGradeLevel)),
    where("purpose", "==", "battle_quiz"),
    where("isPublished", "==", true),
    limit(20)
  );

  const snapshot = await getDocs(battleQuery);

  const questions = snapshot.docs.flatMap((docSnap) => {
    const data = docSnap.data();

    if (!Array.isArray(data.questions)) {
      return [];
    }

    return data.questions
      .map((question, index) => {
        if (!question || typeof question !== "object" || Array.isArray(question)) {
          return null;
        }

        return normalizeQuestion({
          question,
          parentData: data,
          parentId: docSnap.id,
          index,
        });
      })
      .filter((question) => {
        return (
          question &&
          question.question &&
          question.answer &&
          question.choices.length >= 2 &&
          question.choices.includes(question.answer)
        );
      });
  });

  return shuffleArray(questions);
};
