import { NEGATIVE_RULES } from '../data/negativeHints';

export interface NegativeWarning {
  fieldKey: string;
  fieldLabel: string;
  matchedText: string;
  ruleId: string;
  message: string;
  suggestion: string;
  replaceWith?: string;
}

export interface CheckTargetField {
  key: string;
  label: string;
  value: string;
}

/**
 * 複数の入力欄を走査し、否定表現の検知リストを返す純粋関数
 */
export function checkNegativePhrases(
  fields: readonly CheckTargetField[]
): NegativeWarning[] {
  const warnings: NegativeWarning[] = [];

  for (const field of fields) {
    const text = field.value.trim();
    if (!text) continue;

    // 1つの入力欄につき最初にマッチした具体ルールを優先（重複警告を防止）
    for (const rule of NEGATIVE_RULES) {
      const match = text.match(rule.pattern);
      if (match) {
        warnings.push({
          fieldKey: field.key,
          fieldLabel: field.label,
          matchedText: match[0],
          ruleId: rule.id,
          message: rule.message,
          suggestion: rule.suggestion,
          replaceWith: rule.replaceWith,
        });
        break;
      }
    }
  }

  return warnings;
}