<script lang="ts">
	import SettingsSubnav, { type SettingsSection } from './SettingsSubnav.svelte';

	let section = $state<SettingsSection>('engine');
</script>

<SettingsSubnav bind:section />
<p data-testid="active-section">{section}</p>
