export default {
  language: 'en-US',
  namespace: 'userSet',
  resources: {
    name: 'Name',
    namePlaceholder: 'Enter name',
    email: 'Email',
    emailPlaceholder: 'Enter email',
    phone: 'Phone',
    phonePlaceholder: 'Enter phone',
    phoneInvalid: 'Enter a valid phone number',
    department: 'Department',
    departmentPlaceholder: 'Select a department',
    roles: 'Roles',
    rolesPlaceholder: 'Select roles',
    save: 'Save',
    cancel: 'Cancel',
    required: 'This field is required',
    emailInvalid: 'Enter a valid email address',
    message: {
      modifySuccess: 'User updated',
    },
    passwordView: {
      description: 'The user has been created. Share the initial password securely.',
    },
  },
} satisfies I18n.Locale;
