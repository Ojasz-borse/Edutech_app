import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const phoneRegex = /^[+]?[\d\s-]{8,15}$/;

export const registerSchoolSchema = z.object({
  school_name: z.string().trim().min(3, 'School name must be at least 3 characters'),
  official_email: z.string().trim().email('Enter a valid official email address'),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid 8–15 digit phone number'),
  address: z.string().trim().min(5, 'Enter full institution address'),
  school_start_time: z.string().regex(timeRegex, 'Use HH:MM 24-hour format (e.g. 08:30)'),
  school_end_time: z.string().regex(timeRegex, 'Use HH:MM 24-hour format (e.g. 15:00)'),
  working_days: z.array(z.string()).min(1, 'Select at least one working day'),
  require_approval: z.boolean(),
});

export const registerTeacherSchema = z.object({
  school_code: z.string().trim().min(4, 'Enter a valid school code (e.g. XYZ-4821)'),
  teacher_name: z.string().trim().min(2, 'Teacher name is required'),
  address: z.string().trim().min(4, 'Address is required'),
  class_teaching: z.number().int().min(1).max(10),
  is_class_teacher: z.boolean(),
  subject_teaching: z.string().trim().min(2, 'Subject is required'),
  phone_number: z.string().trim().regex(phoneRegex, 'Enter a valid phone number'),
  teacher_start_time: z.string().regex(timeRegex, 'Use HH:MM format'),
  teacher_end_time: z.string().regex(timeRegex, 'Use HH:MM format'),
});

export const registerStudentSchema = z.object({
  school_code: z.string().trim().min(4, 'Enter a valid school code (e.g. XYZ-4821)'),
  student_name: z.string().trim().min(2, 'Student name is required'),
  roll_number: z.string().trim().min(1, 'Roll number is required').max(20),
  phone_number: z.string().trim().regex(phoneRegex, 'Enter a valid student/guardian phone'),
  parent_email: z.string().trim().email('Valid parent email is required for alerts'),
  parent_phone: z.string().trim().regex(phoneRegex, 'Valid parent phone is required for SMS alerts'),
  class_grade: z.number().int().min(1).max(10),
  age: z.number().int().min(5, 'Age must be 5–18').max(18, 'Age must be 5–18'),
});

export const questionSchema = z.object({
  class_grade: z.number().int().min(1).max(10),
  subject: z.string().trim().min(2, 'Subject is required'),
  topic_taught: z.string().trim().min(2, 'Topic is required'),
  question_type: z.enum(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER']),
  prompt: z.string().trim().min(5, 'Question prompt must be at least 5 characters'),
  options: z.array(z.string()).min(1),
  correct_answer: z.string().trim().min(1, 'Correct answer is required'),
  marks: z.number().int().min(1).max(20),
});
