<!-- Cuttle in Vue: values, events, a list and a form. -->
<script setup lang="ts">
import "cuttle-ui/button.js";
import "cuttle-ui/checkbox.js";
import "cuttle-ui/dialog.js";
import "cuttle-ui/select.js";
import "cuttle-ui/text-field.js";
import { reactive, ref } from "vue";

import { KINDS, showTheme, THEMES } from "../../shared.ts";

const data = reactive({ name: "", kind: "", agree: false });
const sent = ref("");
const open = ref(false);
const send = (event: Event) => {
  sent.value = JSON.stringify([...new FormData(event.target as HTMLFormElement)]);
};
showTheme(THEMES[0].name);
</script>

<template>
  <main>
    <cuttle-select label="Theme" :value="THEMES[0].name" @change="showTheme($event.target.value)">
      <cuttle-option v-for="theme in THEMES" :key="theme.name" :value="theme.name">
        {{ theme.name }}
      </cuttle-option>
    </cuttle-select>
    <form @submit.prevent="send">
      <!-- v-model works on the text field: it has a value, and sends input. -->
      <cuttle-text-field name="name" label="Name" required v-model="data.name"></cuttle-text-field>
      <cuttle-select
        name="kind"
        label="Kind"
        :value="data.kind"
        @change="data.kind = $event.target.value"
      >
        <cuttle-option v-for="kind in KINDS" :key="kind.value" :value="kind.value">
          {{ kind.label }}
        </cuttle-option>
      </cuttle-select>
      <cuttle-checkbox
        name="agree"
        :checked="data.agree"
        @change="data.agree = $event.target.checked"
        >I agree</cuttle-checkbox
      >
      <cuttle-button type="submit" intent="primary">Send</cuttle-button>
    </form>
    <cuttle-button @click="Object.assign(data, { name: 'Ada', kind: 'home', agree: true })"
      >Fill in</cuttle-button
    >
    <cuttle-button @click="open = true">Open</cuttle-button>
    <cuttle-dialog :open="open" closable @cuttle-close="open = false">
      <span slot="title">A dialog</span>
    </cuttle-dialog>
    <output id="state">{{ JSON.stringify(data) }}</output>
    <output id="sent">{{ sent }}</output>
    <output id="open">{{ open }}</output>
  </main>
</template>
