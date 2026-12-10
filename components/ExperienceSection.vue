<script setup lang="ts">
/**
 * Work history, kept in step with the CV (JKC_DEV_Resume_2026_Senior_ATS.pdf):
 * same companies, titles and dates. A company with more than one title lists
 * each, newest first, as the CV does.
 *
 * AXIALINK is the company's current name; it was OSL International Inc., and
 * the CV says so, so this does too.
 */
interface Role {
  title: string
  period: string
  points: string[]
}
interface Job {
  company: string
  formerly?: string
  period: string
  roles: Role[]
}

const jobs: Job[] = [
  {
    company: 'AXIALINK',
    formerly: 'OSL International Inc.',
    period: '2025 - Present',
    roles: [
      {
        title: 'Senior Software Engineer',
        period: 'Aug 2026 - Present',
        points: [
          'Lead code reviews and set the coding standards for the .NET and Angular codebases.',
          'Make the architecture and technical decisions for new features and legacy modernization.',
          'Ship faster with agentic AI workflows in Claude Code, Antigravity and OpenAI Codex, using custom agent skills and MCP servers.',
        ],
      },
      {
        title: 'Software Engineer',
        period: 'Apr 2025 - Aug 2026',
        points: [
          'Migrated legacy .NET services to .NET 9 and FastEndpoints, for better performance and easier upkeep.',
          'Built full-stack features end to end: .NET services and Angular front ends in an Nx monorepo.',
        ],
      },
    ],
  },
  {
    company: 'Fujitsu',
    period: '2023 - 2025',
    roles: [
      {
        title: 'Application System Engineer / Consultant',
        period: '2023 - 2025',
        points: [
          'Designed, programmed, tested and fixed defects across client applications, including a hospital records system.',
          'Handled change requests, status reports and emergency production support.',
        ],
      },
    ],
  },
  {
    company: 'RD Pawnshop',
    period: '2021 - 2023',
    roles: [
      {
        title: 'Team Lead',
        period: '2023',
        points: ['Led the team\'s tasks and deadlines, keeping code quality up and delivery on time.'],
      },
      {
        title: 'Programmer',
        period: '2021 - 2023',
        points: [
          'Built .NET applications (C#, ASP.NET MVC) on SQL Server.',
          'Fixed bugs, reviewed code, shipped features, and kept the documentation and Git history in order.',
        ],
      },
    ],
  },
]
</script>

<template>
  <section id="experience" class="py-24 md:py-32 border-t border-border-muted" aria-labelledby="experience-title">
    <div class="container-edge">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div class="lg:col-span-4">
          <p class="eyebrow mb-4">Experience</p>
          <h2 id="experience-title" class="font-display text-3xl md:text-4xl leading-tight">
            Five years shipping<br />
            <span class="italic text-accent">enterprise software</span>
          </h2>
        </div>

        <ol class="lg:col-span-8 space-y-10">
          <li
            v-for="job in jobs"
            :key="job.company"
            class="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 pb-10 border-b border-border-muted last:border-0"
          >
            <div>
              <p class="text-sm text-text-muted tabular-nums">{{ job.period }}</p>
              <p class="text-lg mt-1">{{ job.company }}</p>
              <p v-if="job.formerly" class="text-sm text-text-muted mt-1">Formerly {{ job.formerly }}</p>
            </div>
            <div class="md:col-span-2 space-y-8">
              <div v-for="role in job.roles" :key="role.title">
                <h3 class="font-display italic text-2xl">{{ role.title }}</h3>
                <!-- Only a company with several titles needs each one dated; the company line already dates the rest. -->
                <p v-if="job.roles.length > 1" class="text-sm text-text-muted tabular-nums mt-1">{{ role.period }}</p>
                <div class="mb-3" />
                <ul class="exp-points text-text-muted leading-relaxed max-w-prose space-y-2">
                  <li v-for="pt in role.points" :key="pt">{{ pt }}</li>
                </ul>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.exp-points li {
  position: relative;
  padding-left: 1.1em;
}
.exp-points li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.75em;
  width: 0.4em;
  height: 1px;
  background: currentColor;
}
</style>
