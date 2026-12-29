/**
 * Formats the editable ProjectBrief object into a clean, shareable plain-text/Markdown brief.
 */
export function formatBriefAsMarkdown(brief) {
  const lines = [];

  lines.push(`# ${brief.project_title || 'Untitled Project Brief'}`);
  if (brief.summary) {
    lines.push('');
    lines.push(brief.summary.trim());
  }

  lines.push('');
  lines.push('## Confirmed Requirements');
  if (brief.confirmed_requirements?.length) {
    for (const item of brief.confirmed_requirements) {
      const prefix = item.category ? `[${item.category}] ` : '';
      lines.push(`- ${prefix}${item.text}`);
      if (item.source_quote) {
        lines.push(`  > "${item.source_quote}"`);
      }
    }
  } else {
    lines.push('- None confirmed yet.');
  }

  lines.push('');
  lines.push('## Unclear / Ambiguous Requirements');
  if (brief.ambiguous_requirements?.length) {
    for (const item of brief.ambiguous_requirements) {
      const flag = item.needs_human_review ? ' [Needs Review]' : '';
      lines.push(`- ${item.text}${flag}`);
      if (item.reason) {
        lines.push(`  - Why unclear: ${item.reason}`);
      }
    }
  } else {
    lines.push('- None identified.');
  }

  lines.push('');
  lines.push('## Missing Information / Decisions');
  if (brief.missing_information?.length) {
    for (const item of brief.missing_information) {
      const priority = item.priority ? ` (${item.priority} priority)` : '';
      lines.push(`- ${item.item}${priority}`);
      if (item.why_it_matters) {
        lines.push(`  - Impact: ${item.why_it_matters}`);
      }
    }
  } else {
    lines.push('- None identified.');
  }

  lines.push('');
  lines.push('## Suggested Clarification Questions');
  if (brief.clarification_questions?.length) {
    brief.clarification_questions.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.question}`);
      if (item.context) {
        lines.push(`   - Context: ${item.context}`);
      }
    });
  } else {
    lines.push('- None suggested.');
  }

  lines.push('');
  lines.push('## Deliverables Checklist');
  if (brief.deliverables?.length) {
    for (const item of brief.deliverables) {
      const check = item.completed ? 'x' : ' ';
      const reviewTag = item.needs_review ? ' [Tentative - Needs Review]' : '';
      lines.push(`- [${check}] ${item.title}${reviewTag}`);
      if (item.description) {
        lines.push(`  - ${item.description}`);
      }
    }
  } else {
    lines.push('- None listed.');
  }

  lines.push('');
  lines.push('## Original Client Request');
  lines.push('```');
  lines.push(brief.original_request || '');
  lines.push('```');

  return lines.join('\n');
}

export function formatQuestionsOnly(brief) {
  if (!brief.clarification_questions?.length) {
    return 'No clarification questions to copy.';
  }
  const intro = `Hi! Thanks for sharing the details for ${brief.project_title || 'the project'}. Before I finalize the scope and timeline, could you clarify a few quick questions?`;
  const numbered = brief.clarification_questions
    .map((q, idx) => `${idx + 1}. ${q.question}`)
    .join('\n');
  return `${intro}\n\n${numbered}\n\nOnce confirmed, I will send over a final project plan.`;
}
