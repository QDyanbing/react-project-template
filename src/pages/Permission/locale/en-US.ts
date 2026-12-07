export default {
  language: 'en-US',
  namespace: 'permission',
  resources: {
    search: {
      keyword: 'Enter permission code or name',
    },
    column: {
      name: 'Permission name',
      code: 'Permission code',
      description: 'Description',
      creator: 'Created by',
      gmtCreate: 'Creation date',
      modifier: 'Modified by',
      gmtModify: 'Modification date',
      action: 'Actions',
    },
    action: {
      create: 'Create permission',
      modify: 'Edit',
      delete: 'Delete',
      deleteConfirm: 'Delete this permission?',
    },
    form: {
      code: 'Permission code',
      codePlaceholder: 'Enter permission code',
      name: 'Permission name',
      namePlaceholder: 'Enter permission name',
      description: 'Description',
      descriptionPlaceholder: 'Enter a permission description',
      parent: 'Parent permission',
      parentPlaceholder: 'Leave empty for a top-level permission',
      save: 'Save',
      cancel: 'Cancel',
      required: 'This field is required',
      modify: 'Edit permission',
    },
    message: {
      createSuccess: 'Permission created',
      modifySuccess: 'Permission updated',
      deleteSuccess: 'Permission deleted',
    },
  },
} satisfies I18n.Locale;
