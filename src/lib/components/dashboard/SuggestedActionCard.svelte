<script lang="ts">
	import { suggestedActionForState, type SuggestedAction } from './suggested-action';
	import type { HypeState } from './studio-config';

	interface Props {
		hypeState: HypeState;
		action?: SuggestedAction;
	}

	let { hypeState, action }: Props = $props();

	const data = $derived(action ?? suggestedActionForState(hypeState));
</script>

<section class="dash-card suggested-action" aria-labelledby="suggested-action-title">
	<p class="dash-eyebrow">{data.eyebrow}</p>
	<h2 id="suggested-action-title">{data.title}</h2>
	<p class="dash-muted suggested-action-detail">{data.detail}</p>
</section>
