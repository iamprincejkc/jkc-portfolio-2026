<template>
  <!-- The public portfolio shell. -->
  <div>
    <SiteHeader />
    <slot />
    <SiteFooter />
    <!-- Mouse only; renders nothing on touch or with reduced motion. -->
    <CustomCursor />
  </div>
</template>
