export default {
  language: 'zh-CN',
  namespace: 'permission',
  resources: {
    search: {
      keyword: '请输入权限编码或名称',
    },
    column: {
      name: '权限名称',
      code: '权限编码',
      description: '权限描述',
      creator: '创建人',
      gmtCreate: '创建日期',
      modifier: '修改人',
      gmtModify: '修改日期',
      action: '操作',
    },
    action: {
      create: '新增权限',
      modify: '编辑',
      delete: '删除',
      deleteConfirm: '确定删除该权限吗？',
    },
    form: {
      code: '权限编码',
      codePlaceholder: '请输入权限编码',
      name: '权限名称',
      namePlaceholder: '请输入权限名称',
      description: '权限描述',
      descriptionPlaceholder: '请输入权限描述',
      parent: '上级权限',
      parentPlaceholder: '留空表示一级权限',
      save: '保存',
      cancel: '取消',
      required: '此项为必填项',
      modify: '编辑权限',
    },
    message: {
      createSuccess: '权限创建成功',
      modifySuccess: '权限修改成功',
      deleteSuccess: '权限删除成功',
    },
  },
} satisfies I18n.Locale;
