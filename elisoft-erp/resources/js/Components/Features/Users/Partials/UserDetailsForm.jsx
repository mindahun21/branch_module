import InputLabel from '@/Components/Shared/UI/InputLabel';
import TextInput from '@/Components/Shared/UI/TextInput';
import InputError from '@/Components/Shared/UI/InputError';

export default function UserDetailsForm({ data, setData, errors }) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                    <InputLabel htmlFor="full_name" value="Full Name" />
                    <TextInput
                        id="full_name"
                        value={data.full_name}
                        onChange={(e) => setData('full_name', e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full"
                        required
                    />
                    <InputError message={errors.full_name} />
                </div>

                <div className="space-y-1.5">
                    <InputLabel htmlFor="email" value="Email Address" />
                    <TextInput
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="name@elisoft.com"
                        className="w-full"
                        required
                    />
                    <InputError message={errors.email} />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                    <InputLabel htmlFor="phone_number" value="Phone Number (Optional)" />
                    <TextInput
                        id="phone_number"
                        value={data.phone_number}
                        onChange={(e) => setData('phone_number', e.target.value)}
                        placeholder="+251 ..."
                        className="w-full"
                    />
                    <InputError message={errors.phone_number} />
                </div>
            </div>
        </div>
    );
}
