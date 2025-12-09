// services/validation/UpdateJobSeekerValidation.service.ts
import Joi from "joi";

const experienceSchema = Joi.object({
  title: Joi.string(),
  company: Joi.string(),
  location: Joi.string().optional(),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().optional(),
  currentlyWorking: Joi.boolean().optional(),
  description: Joi.string().allow("").max(2000).optional(),
}).min(1);

const educationSchema = Joi.object({
  institution: Joi.string(),
  degree: Joi.string(),
  field: Joi.string(),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().optional(),
  grade: Joi.string().optional(),
  description: Joi.string().allow("").max(2000).optional(),
}).min(1);

const certificationSchema = Joi.object({
  title: Joi.string(),
  authority: Joi.string(),
  issueDate: Joi.date().iso(),
  expirationDate: Joi.date().iso().optional(),
  credentialID: Joi.string().optional(),
  credentialURL: Joi.string().uri().optional(),
}).min(1);

const portfolioSchema = Joi.object({
  title: Joi.string(),
  description: Joi.string().allow("").max(1000).optional(),
  link: Joi.string().uri().optional(),
  technologies: Joi.array().items(Joi.string()).optional(),
}).min(1);

const locationSchema = Joi.object({
  city: Joi.string().trim().optional(),
  state: Joi.string().trim().optional(),
})
  .min(1)
  .messages({
    "object.min": "Location must include at least city or state",
  });

export const updateJobSeekerSchema = Joi.object({
  bio: Joi.string().max(2000).allow("").optional(),

  location: locationSchema.optional(),

  hasDisability: Joi.boolean().optional(),

  interestedRoles: Joi.array().items(Joi.string().trim()).min(1).optional(),
  skills: Joi.array().items(Joi.string().trim()).min(1).optional(),
  interests: Joi.array().items(Joi.string().trim()).min(1).optional(),

  experienceLevel: Joi.string()
    .valid("entry_level", "mid_level", "senior_level")
    .optional(),

  workMode: Joi.string().valid("office", "hybrid", "remote").optional(),

  jobType: Joi.string()
    .valid("full_time", "part_time", "contract", "internship")
    .optional(),

  industry: Joi.string().trim().optional(),
  resume: Joi.string().uri().optional(),

  experience: Joi.array().items(experienceSchema).max(20).optional(),
  education: Joi.array().items(educationSchema).max(10).optional(),
  certifications: Joi.array().items(certificationSchema).max(20).optional(),
  portfolio: Joi.array().items(portfolioSchema).max(15).optional(),
})
  .min(1)
  .options({ stripUnknown: true })
  .messages({
    "object.min": "At least one field is required to update the profile",
  });

// export class UpdateJobSeekerService {
//   static async validate(data: any) {
//     return updateJobSeekerSchema.validateAsync(data, {
//       abortEarly: false,
//       convert: true,
//     });
//   }
// }
