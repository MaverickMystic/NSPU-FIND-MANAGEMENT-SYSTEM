import * as z from "zod";
import i18n from "i18next";
export const SignUpSchema = z.object({
  name: z
    .string({ message:i18n.t("name_is_required") })
    .nonempty({ message: i18n.t("name_is_required") })
    .min(2, { message: i18n.t("name_must_be_atleast_2_characters") }),
  email: z
    .email({ message: i18n.t("enter_valid_email") })
    .nonempty({ message: i18n.t("email_is_required" )}),
  password: z
    .string({ message: i18n.t("password_is_required") })
    .min(6, { message: i18n.t("password_must_be_atleast_6_characters") }),
});

export type SignUpForm = z.infer<typeof SignUpSchema>;

export const LoginSchema = z.object({
  email: z
    .email({ message: i18n.t("enter_valid_email") })
    .nonempty({ message: i18n.t("email_is_required") }),
  password: z
    .string({ message:i18n.t("password_is_required") })
    .min(6, { message: i18n.t("password_must_be_atleast_6_characters") }),
});
export type LoginForm = z.infer<typeof LoginSchema>;

export const newFileSchema = z.object({
  name: z
    .string({ message: i18n.t("name_is_required") })
    .nonempty({ message: i18n.t('name_is_required') })
    .min(2, { message: i18n.t('name_must_be_atleast_2_characters') })
      .regex(/^\S*$/, i18n.t("name_cannot_contain_whitespace")),
  duedate: z.string().nullable().optional(),
  sender: z.string().nullable().optional(),
  receiver: z.string().nullable().optional(),
  important: z.boolean().optional(),
  visible: z.boolean().optional(),
  category_id: z.string().nonempty({ message:i18n.t("please-choose_category") }),
  department_ids: z.array(z.uuid()).optional(),
  path: z.string().min(1, i18n.t("file_is_required")),
  filetype: z.string(),
  inboxoroutbox: z.string(),
  size: z.number(),
  created_at: z.string().optional()
});
export type newFile = z.infer<typeof newFileSchema>;

export const UserRoleEnum = z.string();
export const UserSchema = z.object({
  name: z
    .string({ message:i18n.t("file_is_required") })
    .nonempty({ message: i18n.t("name_is_required") })
    .min(2, { message: i18n.t('name_must_be_atleast_2_characters') }),
  email: z
    .email({ message:i18n.t("enter_valid-email") })
    .nonempty({ message:i18n.t("email_is_required") }),
  role: UserRoleEnum.default("user").nullable().optional(),
  department_ids: z.array(z.uuid()).optional(),
  phone: z.string().min(1,i18n.t("phone_is_required")),
  university: z.string().min(1, i18n.t("university_is_required")),
});
export type profile = z.infer<typeof UserSchema>;

export const PasswordSchema = z
  .object({
    oldPassword: z
      .string()
      .min(6, i18n.t("old_password_is_not_valid")),
    newPassword: z
      .string()
      .min(6, i18n.t("password_must_be_atleast_6_characters")),
    confirmPassword: z
      .string()
      .min(6, i18n.t("password_must_be_atleast_6_characters")),
  })
  .refine((a) => a.newPassword === a.confirmPassword, {
    message: i18n.t("passwords_do_not_match"),
    path: ["confirmPassword"],
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: i18n.t("new_password_cannot_be_same_as_old_password"),
    path: ["newPassword"],
  });
export type password = z.infer<typeof PasswordSchema>;

export const updateFileSchema = z.object({
  name: z
    .string({ message: i18n.t("name_is_required") })
    .nonempty({ message: i18n.t("name_is_required") })
    .min(2, { message: i18n.t("name_must_be_atleast_2_characters") })
    .regex(/^\S*$/, i18n.t("name_cannot_contain_whitespace")),
  category_id: z
    .string()
    .nonempty({ message: i18n.t("please-choose_category") }),
  department_ids: z.any(), // optional, might be undefined if none selected
  duedate: z
    .string()
    .nullable()
    .optional()
    .refine(
      (val) => {
        if (!val) return true; // allow empty/null
        // validate ISO datetime-local format roughly
        return !isNaN(Date.parse(val));
      },
      { message: i18n.t("invalid_date") }
    ),
  sender: z.string().nullable().optional(),
  receiver: z.string().nullable().optional(),
  visible: z.boolean().optional(),
  important: z.boolean().optional(),
  inboxoroutbox: z.string().optional(),
});
export type updateFile = z.infer<typeof updateFileSchema>;