<script lang="ts">
	import SettingsEngineCard from './SettingsEngineCard.svelte';
	import SettingsLevelsCard from './SettingsLevelsCard.svelte';
	import SettingsOverlayCard from './SettingsOverlayCard.svelte';
	import SettingsPetsCard from './SettingsPetsCard.svelte';
	import SettingsSubnav, { type SettingsSection } from './SettingsSubnav.svelte';
	import SettingsTogglesCard from './SettingsTogglesCard.svelte';
	import { resetConfig, studio } from './studio-store.svelte';

	let section = $state<SettingsSection>('pets');
</script>

<SettingsSubnav {section} onselect={(next) => (section = next)} />

{#if studio.saveMessage}
	<p class="dash-muted" role="status">{studio.saveMessage}</p>
{/if}

<div class="dash-actions">
	<button type="button" class="ghost-btn" onclick={resetConfig}>Reset to defaults</button>
</div>

{#if section === 'pets'}
	<SettingsPetsCard />
{:else if section === 'levels'}
	{#key studio.configEpoch}
		<SettingsLevelsCard />
	{/key}
{:else if section === 'engine'}
	<SettingsEngineCard />
{:else if section === 'overlay'}
	<SettingsOverlayCard />
{:else}
	<SettingsTogglesCard />
{/if}
