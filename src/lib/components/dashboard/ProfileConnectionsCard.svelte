<script lang="ts">
	interface Props {
		kickConnected?: boolean;
		supabaseConnected?: boolean;
	}

	let { kickConnected = false, supabaseConnected = true }: Props = $props();
</script>

<section class="dash-card">
	<h2>Connections</h2>
	<div class="setting-row">
		<div>
			<strong>KICK</strong>
			<p class="dash-muted">
				{kickConnected ? 'Connected · OAuth active' : 'Not connected · Link your channel'}
			</p>
		</div>
		<button type="button" class="ghost-btn" disabled title="Disconnect not available in this build">
			Disconnect
		</button>
	</div>
	<div class="setting-row">
		<div>
			<strong>Supabase Auth</strong>
			<p class="dash-muted">
				{supabaseConnected ? 'Connected · Session valid' : 'Dev bypass · No real session'}
			</p>
		</div>
		<button type="button" class="ghost-btn" disabled title="Disconnect not available in this build">
			Disconnect
		</button>
	</div>
</section>
