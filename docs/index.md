---
layout: home
title: Wellenplan
markdownStyles: false
---

<script setup>
import HomePage from "../src/ui/components/home/home-page.vue";
import { data } from "./home.data.ts";
</script>

<HomePage :schedules="data.schedules" />
