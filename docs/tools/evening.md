---
title: Planner (moved)
description: The Evening Planner is now the Planner.
---

<script setup>
import { onMounted } from "vue";
import { withBase } from "vitepress";
// Old bookmarks: GitHub Pages has no redirects, so the page forwards itself.
onMounted(() => location.replace(withBase("/planner/") + location.search + location.hash));
</script>

# The Evening Planner moved

It is now the [Planner](../planner/index.md), and it opens on what you can hear right now.
