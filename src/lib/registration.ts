import { z } from "zod";

export const YEARS = [
  "1st year (L1)",
  "2nd year (L2)",
  "3rd year (L3)",
  "Master 1",
  "Master 2",
  "PhD",
];
export const registrationSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required.").max(60),
  last_name: z.string().trim().min(1, "Last name is required.").max(60),
  date_of_birth: z.string().min(1, "Date of birth is required."),
  major: z.string().trim().min(1, "University major is required.").max(100),
  academic_year: z.enum(YEARS, { error: "Select an academic year." }),
  interests: z.string().trim().min(1, "Tell us your interests.").max(300),
  bio: z.string().trim().min(1, "Short biography is required.").max(600),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});
export const registrationSteps = [
  ["first_name", "last_name", "date_of_birth"],
  ["major", "academic_year", "interests", "bio"],
  ["email", "password"],
] as const;
