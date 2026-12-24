<script setup lang="ts">
import { StatusCodes } from 'http-status-codes';

throw createError({
  status: StatusCodes.NOT_FOUND,
  statusText: 'Not Found',
  fatal: true
});
</script>

<template>
  <div />
</template>
