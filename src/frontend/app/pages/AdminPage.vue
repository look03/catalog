<template>
  <AdminWgTableWithFilters
    @action:update-data="getList"
    @action:delete="deleteRow"
    @action:bulk-delete="deleteRows"
    @action:show-edit-form="openEditForm"
    @action:save-section="createSection"
    @action:update-section="updateSection"
    @action:save-product="createProduct"
    @action:update-product="updateProduct"
  />
</template>

<script setup lang="ts">
const {
  getList,
  deleteRow,
  deleteRows,
  createSection,
  createProduct,
  openEditForm,
  updateSection,
  updateProduct
} = useAdminModule();

await getList();
</script>

<style scoped></style>
