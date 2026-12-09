<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

#[Fillable(['spent_on', 'description', 'amount'])]
final class Expense extends Model
{
    use LogsActivity, SoftDeletes;

    /** Records operational expense changes and their actor. */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->useLogName('expenses')->logFillable()->logOnlyDirty()->dontLogEmptyChanges();
    }

    /**
     * Keeps rupiah amounts numeric and the expense date timezone independent.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['amount' => 'integer'];
    }
}
