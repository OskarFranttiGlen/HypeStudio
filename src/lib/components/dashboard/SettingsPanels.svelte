<script lang="ts">
	import SettingsEngineCard from './SettingsEngineCard.svelte';
	import SettingsLevelsCard from './SettingsLevelsCard.svelte';
	import SettingsOverlayCard from './SettingsOverlayCard.svelte';
	import SettingsPetsCard from './SettingsPetsCard.svelte';
	import SettingsSubnav, { type SettingsSection } from './SettingsSubnav.svelte';
	import SettingsTogglesCard from './SettingsTogglesCard.svelte';
	import { dashboardMock } from './mock-data';
	import { resetConfig, studio } from './studio-store.svelte';

	interface Props {
		overlayUrl?: string | null;
	}

	let { overlayUrl = null }: Props = $props();

	let section = $state<SettingsSection>('pets');
</script>

<div class="settings-toolbar">
	<SettingsSubnav {section} onselect={(next) => (section = next)} />
	<div class="dash-actions">
		<button type="button" class="ghost-btn" onclick={resetConfig}>Reset to defaults</button>
	</div>
</div>

{#if studio.saveMessage}
	<p class="dash-muted" role="status">{studio.saveMessage}</p>
{/if}

{#if section === 'pets'}
	<SettingsPetsCard />
{:else if section === 'levels'}
	{#key studio.configEpoch}
		<SettingsLevelsCard />
	{/key}
{:else if section === 'engine'}
	<SettingsEngineCard />
{:else if section === 'overlay'}
	<SettingsOverlayCard overlayUrl={overlayUrl ?? dashboardMock.overlayUrl} />
{:else}
	<SettingsTogglesCard />
{/if}
