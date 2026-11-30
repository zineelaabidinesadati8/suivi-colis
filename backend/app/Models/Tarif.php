<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Tarif extends Model { protected $fillable=['label','min_weight','max_weight','price','active']; protected function casts(): array{return ['active'=>'boolean'];} }
