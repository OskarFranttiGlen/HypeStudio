import { describe, expect, it } from 'vitest';
import {
	createPetReaction,
	nextReactionId,
	petReactionTriggerLabel,
	reactionLabelIsUnique
} from './pet-reactions';

describe('pet-reactions', () => {
	it('builds a reaction from a draft with a generated id and default sprite', () => {
		const reaction = createPetReaction({ label: 'Gift sub', trigger: 'gift_sub' }, 'reaction-1');
		expect(reaction.id).toBe('reaction-1');
		expect(reaction.label).toBe('Gift sub');
		expect(reaction.trigger).toBe('gift_sub');
		expect(reaction.pet.mode).toBe('default');
		expect(reaction.pet.defaultSrc).toBe('/pets/reaction-gift_sub.webp');
	});

	it('falls back to the trigger label when the draft label is blank', () => {
		const reaction = createPetReaction({ label: '   ', trigger: 'donation' }, 'r-2');
		expect(reaction.label).toBe('Donation');
	});

	it('generates unique ids that do not collide with existing reactions', () => {
		const existing = [
			createPetReaction({ label: 'A', trigger: 'custom' }, 'reaction-1'),
			createPetReaction({ label: 'B', trigger: 'custom' }, 'reaction-2')
		];
		expect(nextReactionId(existing)).toBe('reaction-3');
	});

	it('reports duplicate labels ignoring case and whitespace', () => {
		const reactions = [createPetReaction({ label: 'Gift Sub', trigger: 'gift_sub' }, 'r-1')];
		expect(reactionLabelIsUnique(reactions, 'gift sub')).toBe(false);
		expect(reactionLabelIsUnique(reactions, 'Donation')).toBe(true);
		expect(reactionLabelIsUnique(reactions, 'gift sub', 'r-1')).toBe(true);
	});

	it('exposes human-readable trigger labels', () => {
		expect(petReactionTriggerLabel('gift_sub')).toBe('Gift sub');
		expect(petReactionTriggerLabel('custom')).toBe('Custom');
	});
});
