const Joi = require('joi');
const { storableSlugs } = require("./utils/categories.js");

module.exports.listingSchema = listingSchema = Joi.object({
    listing : Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        category: Joi.string()
            .valid(...storableSlugs)
            .required()
            .messages({
                "any.only": "Please choose a category.",
                "string.empty": "Please choose a category.",
                "any.required": "Please choose a category.",
            }),
        location: Joi.string().required(),
        country: Joi.string().required(),
        price: Joi.number().required().min(0),
        deleteImages: Joi.array().items(Joi.string()).single().default([]),
        image: Joi.object({
            url: Joi.string().allow("", null),
            filename: Joi.string().allow("", null)
            })
    }).required()
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required(),
    }).required(),
});

module.exports.signupSchema = Joi.object({
    username: Joi.string()
        .trim()
        .pattern(/^[A-Za-z0-9_.-]{3,30}$/)
        .required()
        .messages({
            "string.pattern.base": "Username must be 3-30 characters and use only letters, numbers, dots, dashes or underscores.",
            "string.empty": "Username is required.",
            "any.required": "Username is required.",
        }),
    email: Joi.string()
        .trim()
        .lowercase()
        .email({ minDomainSegments: 2 })
        .required()
        .messages({
            "string.email": "Please enter a valid email address.",
            "string.empty": "Email is required.",
            "any.required": "Email is required.",
        }),
    password: Joi.string()
        .required()
        .messages({
            "string.empty": "Password is required.",
            "any.required": "Password is required.",
        }),
});

const nameField = Joi.string()
    .trim()
    .allow("")
    .max(40)
    .pattern(/^[\p{L}][\p{L}\s'’.-]*$/u)
    .messages({
        "string.pattern.base": "Names can use letters, spaces, hyphens and apostrophes only.",
        "string.max": "Names can be up to 40 characters.",
    });

module.exports.profileSchema = Joi.object({
    firstName: nameField,
    lastName: nameField,
});