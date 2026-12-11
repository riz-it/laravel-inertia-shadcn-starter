<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property string|null $name
 * @property string|null $phone
 * @property string|null $address
 */
#[Fillable(['identity', 'name', 'phone', 'address'])]
final class Customer extends Model
{
    use LogsActivity, SoftDeletes;

    protected $hidden = ['identity'];

    /** Identifies contacts by normalized phone, falling back to case-insensitive name. */
    public static function identity(?string $name, ?string $phone): string
    {
        return $phone !== null ? 'phone:'.$phone : 'name:'.mb_strtolower(trim($name ?? ''));
    }

    /** Records lifecycle events without including customer contact values. */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->useLogName('customers');
    }
}
