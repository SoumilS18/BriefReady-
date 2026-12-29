/**
 * Formats individual sections and the complete editable ProjectBrief into clean,
 * shareable plain-text/Markdown output.
 */

export function formatConfirmedSection(brief) {
  if (!brief.confirmed_requirements?.length) return '- None confirmed yet.';
  return brief.confirmed_requirements
    .map((item) => {
      const prefix = item.category ? `[${item.category}] ` : '';
      const quote = item.source_quote ? `\n  Source: "${item.source_quote}"` : '';
      return `- ${prefix}${item.text}${quote}`;
    })
    .join('\n');
}

export function formatUnclearSection(brief) {
  if (!brief.ambiguous_requirements?.length) return '- None identified.';
  return brief.ambiguous_requirements
    .map((item) => {
      const flag = item.needs_human_review ? ' [Needs Review]' : '';
      const reason = item.reason ? `\n  Why unclear: ${item.reason}` : '';
      return `- ${item.text}${flag}${reason}`;
    })
    .join('\n');
}

export function formatMissingSection(brief) {
  if (!brief.missing_information?.length) return '- None identified.';
  return brief.missing_information
    .map((item) => {
      const priority = item.priority ? ` (${item.priority} priority)` : '';
      const impact = item.why_it_matters ? `\n  Impact: ${item.why_it_matters}` : '';
      return `- ${item.item}${priority}${impact}`;
    })
    .join('\n');
}

export function formatQuestionsSection(brief) {
  if (!brief.clarification_questions?.length) return '- None suggested.';
  return brief.clarification_questions
    .map((item, idx) => {
      const ctx = item.context ? `\n   Context: ${item.context}` : '';
      return `${idx + 1}. ${item.question}${ctx}`;
    })
    .join('\n');
}

export function formatDeliverablesSection(brief) {
  if (!brief.deliverables?.length) return '- None listed.';
  return brief.deliverables
    .map((item) => {
      const check = item.completed ? 'x' : ' ';
      const reviewTag = item.needs_review ? ' [Tentative - Needs Review]' : '';
      const desc = item.description ? `\n  ${item.description}` : '';
      return `- [${check}] ${item.title}${reviewTag}${desc}`;
    })
    .join('\n');
}

export function formatSectionAsText(sectionKey, brief) {
  switch (sectionKey) {
    case 'original':
      return `Original Client Request\n\n${brief.original_request || ''}`;
    case 'confirmed':
      return `Confirmed Requirements\n\n${formatConfirmedSection(brief)}`;
    case 'unclear':
      return `Unclear Requirements\n\n${formatUnclearSection(brief)}`;
    case 'missing':
      return `Missing Information\n\n${formatMissingSection(brief)}`;
    case 'questions':
      return formatQuestionsOnly(brief);
    case 'deliverables':
      return `Deliverables Checklist\n\n${formatDeliverablesSection(brief)}`;
    default:
      return formatBriefAsMarkdown(brief);
  }
}

export function formatBriefAsMarkdown(brief) {
  const lines = [];

  lines.push(brief.project_title || 'Untitled Project Brief');
  lines.push('='.repeat(Math.min((brief.project_title || 'Untitled Project Brief').length, 60)));

  if (brief.summary?.trim()) {
    lines.push('');
    lines.push(brief.summary.trim());
  }

  lines.push('');
  lines.push('Original Client Request');
  lines.push('-----------------------');
  lines.push(brief.original_request || '');

  lines.push('');
  lines.push('Confirmed Requirements');
  lines.push('----------------------');
  lines.push(formatConfirmedSection(brief));

  lines.push('');
  lines.push('Unclear Requirements');
  lines.push('--------------------');
  lines.push(formatUnclearSection(brief));

  lines.push('');
  lines.push('Missing Information');
  lines.push('-------------------');
  lines.push(formatMissingSection(brief));

  lines.push('');
  lines.push('Clarification Questions');
  lines.push('-----------------------');
  lines.push(formatQuestionsSection(brief));

  lines.push('');
  lines.push('Deliverables Checklist');
  lines.push('----------------------');
  lines.push(formatDeliverablesSection(brief));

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
