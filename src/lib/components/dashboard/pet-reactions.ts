import type { PetSlot } from './studio-config';

export type PetReactionTrigger = 'gift_sub' | 'donation' | 'raid' | 'custom';

export const PET_REACTION_TRIGGERS: readonly PetReactionTrigger[] = [
	'gift_sub',
	'donation',
	'raid',
	'custom'
] as const;

export interface PetReaction {
	id: string;
	label: string;
	trigger: PetReactionTrigger;
	pet: PetSlot;
}

export interface PetReactionDraft {
	label: string;
	trigger: PetReactionTrigger;
}

const TRIGGER_LABELS: Record<PetReactionTrigger, string> = {
	gift_sub: 'Gift sub',
	donation: 'Donation',
	raid: 'Raid',
	custom: 'Custom'
};

export function petReactionTriggerLabel(trigger: PetReactionTrigger): string {
	return TRIGGER_LABELS[trigger];
}

export function createPetReaction(draft: PetReactionDraft, id: string): PetReaction {
	return {
		id,
		label: draft.label.trim() || petReactionTriggerLabel(draft.trigger),
		trigger: draft.trigger,
		pet: {
			mode: 'default',
			defaultSrc: `/pets/reaction-${draft.trigger}.webp`,
			customSrc: null,
			customName: null
		}
	};
}

export function reactionLabelIsUnique(
	reactions: readonly PetReaction[],
	label: string,
	excludeId?: string
): boolean {
	const trimmed = label.trim().toLowerCase();
	return !reactions.some(
		(reaction) => reaction.id !== excludeId && reaction.label.toLowerCase() === trimmed
	);
}

export function nextReactionId(reactions: readonly PetReaction[]): string {
	let n = reactions.length + 1;
	const ids = new Set(reactions.map((reaction) => reaction.id));
	while (ids.has(`reaction-${n}`)) n += 1;
	return `reaction-${n}`;
}
