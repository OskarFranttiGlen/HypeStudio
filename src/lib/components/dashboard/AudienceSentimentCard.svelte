<script lang="ts">
	import {
		audienceSentimentBarPercents,
		audienceSentimentForState,
		audienceSentimentTrendLabel,
		type AudienceSentimentSnapshot
	} from './audience-sentiment';
	import type { HypeState } from './studio-config';

	interface Props {
		hypeState: HypeState;
		snapshot?: AudienceSentimentSnapshot;
	}

	let { hypeState, snapshot }: Props = $props();

	const data = $derived(snapshot ?? audienceSentimentForState(hypeState));
	const bars = $derived(audienceSentimentBarPercents(data));
</script>

<section class="dash-card audience-sentiment" aria-labelledby="audience-sentiment-title">
	<div class="audience-sentiment-head">
		<h2 id="audience-sentiment-title">Audience sentiment</h2>
		<span class="audience-sentiment-trend">{audienceSentimentTrendLabel(data.trend)}</span>
	</div>
	<div class="audience-sentiment-status">
		<span class="audience-sentiment-emoji" aria-hidden="true">{data.emoji}</span>
		<strong class="audience-sentiment-label">{data.label}</strong>
		<span class="audience-sentiment-score">{data.score}/100</span>
	</div>
	<div
		class="audience-sentiment-bars"
		role="img"
		aria-label={`Negative ${data.negative}, neutral ${data.neutral}, positive ${data.positive}`}
	>
		<span class="audience-sentiment-bar audience-sentiment-bar--neg" style="flex: {bars.negative}"
		></span>
		<span class="audience-sentiment-bar audience-sentiment-bar--neu" style="flex: {bars.neutral}"
		></span>
		<span class="audience-sentiment-bar audience-sentiment-bar--pos" style="flex: {bars.positive}"
		></span>
	</div>
	<div class="audience-sentiment-legend">
		<span>negative {data.negative}</span>
		<span>neutral {data.neutral}</span>
		<span>positive {data.positive}</span>
	</div>
</section>
