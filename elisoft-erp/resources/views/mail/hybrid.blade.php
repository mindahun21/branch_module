<x-mail::message>
{{-- Greeting --}}
# Hello {{ $full_name }}!

{{-- The Absolute Source of Truth: The Database Content --}}
<div style="margin-top: 15px;">
    {!! $body !!}
</div>

{{-- Footer --}}
<p style="margin-top: 25px;">
Best regards,<br>
<strong>{{ config('app.name') }}</strong>
</p>
</x-mail::message>
